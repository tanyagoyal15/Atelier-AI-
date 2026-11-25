// The real "phone line": sends the conversation to our own server route
// and yields the reply text piece by piece, like mockStream did.

export type ChatTurn = { role: "user" | "assistant"; content: string };

export async function* fetchStream(history: ChatTurn[], signal: AbortSignal) {
  // 1. Send the whole conversation to our server (the model has no memory)
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages: history }),
    signal, // Stop button aborts this request
  });

  // 2. If the server said no (missing key, limit reached), throw its message
  //    so the chat shows it in the red error line with Retry
  if (!res.ok || !res.body) {
    const msg = await res.text().catch(() => "");
    throw new Error(msg || `Request failed (${res.status})`);
  }

  // 3. Read the response body chunk by chunk as it arrives
  const reader = res.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) return;
    // value is raw bytes; decode to text. { stream: true } keeps a character
    // that was split across two chunks (like ₹ or an emoji) from breaking
    yield decoder.decode(value, { stream: true });
  }
}
