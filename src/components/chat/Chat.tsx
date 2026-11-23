"use client";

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
  return (
    <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-neutral-200">
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
        {initial.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>
    </div>
  );
}
