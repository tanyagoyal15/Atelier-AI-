"use client";

import { useRef, useState, type FormEvent } from "react";
import { mockStream } from "@/lib/mockStream";
import { Span } from "next/dist/trace";
import { abort } from "process";

const FAIL_RATE = 1;

type Role = "user" | "assistant";
type Status = "streaming" | "done" | "error" | "stopped";
type Message = {
  id: string;
  role: Role;
  content: string;
  status: Status;
  error?: string;
};

const initial: Message[] = [
  {
    id: "m1",
    role: "user",
    content: "What should I wear to a sangeet?",
    status: "done",
  },
  {
    id: "m2",
    role: "assistant",
    content: "Try a blush organza lehenga with light dabka work.",
    status: "done",
  },
  { id: "m3", role: "user", content: "Something lighter?", status: "done" },
  {
    id: "m4",
    role: "assistant",
    content: "A mint chanderi kurta set with a gota dupatta.",
    status: "done",
  },
];

function MessageBubble({
  message,
  onRetry,
}: {
  message: Message;
  onRetry?: () => void;
}) {
  const isUser = message.role === "user";
  const isWaiting = message.status === "streaming" && message.content === "";

  return (
    <div
      className={`flex max-w-[78%] flex-col ${isUser ? "ml-auto items-end" : "mr-auto items-start"}`}
    >
      <div
        className={`whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${
          isUser
            ? "bg-neutral-900 text-white"
            : "bg-neutral-100 text-neutral-900"
        }`}
      >
        {isWaiting ? (
          <span className="animate-pulse tracking-widest">•••</span>
        ) : (
          message.content || (
            <span className="italic text-neutral-400">No reply</span>
          )
        )}
      </div>
      {message.status === "stopped" && (
        <span className="mt-1 text-xs text-neutral-400">Stopped</span>
      )}

      {message.status === "error" && (
        <div className="mt-1 flex items-center gap-2 text-xs">
          <span className="text-red-600">
            {message.error ?? "Something went wrong"}
          </span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              aria-label="Retry reply"
              className="rounded border border-neutral-300 px-2 py-0.5 text-neutral-700"
            >
              Retry
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [input, setInput] = useState("");

  const abortRef = useRef<AbortController | null>(null);

  const isStreaming = messages.at(-1)?.status === "streaming";

  function patchMessage(id: string, patch: (m: Message) => Partial<Message>) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)),
    );
  }

  async function startReply(botId: string) {
    abortRef.current?.abort(); // cancel any older stream
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      for await (const token of mockStream(controller.signal, FAIL_RATE)) {
        if (controller.signal.aborted) break;
        patchMessage(botId, (m) => ({ content: m.content + token }));
      }

      patchMessage(botId, () => ({
        status: controller.signal.aborted ? "stopped" : "done",
      }));
    } catch (err) {
      if (controller.signal.aborted) {
        patchMessage(botId, () => ({ status: "stopped" }));
      } else {
        patchMessage(botId, () => ({
          status: "error",
          error: err instanceof Error ? err.message : "Something went wrong.",
        }));
      }
    }
  }

  function handleRetry(botId: string) {
    patchMessage(botId, () => ({
      content: "",
      status: "streaming",
      error: undefined,
    }));
    startReply(botId);
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const text = input.trim();
    if (!text || isStreaming) return;

    const botId = crypto.randomUUID();

    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), role: "user", content: text, status: "done" },
      {
        id: botId,
        role: "assistant",
        content: "",
        status: "streaming",
      },
    ]);

    setInput("");

    await startReply(botId);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-neutral-200">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <MessageBubble
            key={m.id}
            message={m}
            onRetry={
              i === messages.length - 1 ? () => handleRetry(m.id) : undefined
            }
          />
        ))}
      </div>

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 border-t border-neutral-200 p-3"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={1}
          placeholder="Ask about a look"
          className="flex-1 resize-none rounded-lg border border-neutral-300 px-3 py-2 text-sm outline-none focus:border-neutral-900"
        ></textarea>
        {isStreaming ? (
          <button
            type="button" // type = button in stop here matters as any button inside a form defaults to submit, so without it, stop would also submit the form.
            onClick={handleStop}
            aria-label="Stop reply"
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm text-neutral-900"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white disabled:opacity-40"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
