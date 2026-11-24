"use client";

import { useState, type FormEvent } from "react";
import { mockStream } from "@/lib/mockStream";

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

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div
      className={`max-w-[78%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed ${isUser ? "ml-auto bg-neutral-900 text-white" : "mr-auto bg-neutral-100 text-neutral-900"}`}
    >
      {message.content}
    </div>
  );
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>(initial);
  const [input, setInput] = useState("");

  function patchMessage(id: string, patch: (m: Message) => Partial<Message>) {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch(m) } : m)),
    );
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const text = input.trim();
    if (!text) return;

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

    const controller = new AbortController();
    for await (const token of mockStream(controller.signal, 0)) {
      patchMessage(botId, (m) => ({ content: m.content + token }));
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-neutral-200">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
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
        <button
          type="submit"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm text-white cursor-pointer"
        >
          Send
        </button>
      </form>
    </div>
  );
}
