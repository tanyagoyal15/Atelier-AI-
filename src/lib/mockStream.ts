const REPLY =
  "For a sangeet, try the blush organza lehenga with light dabka work. It moves well and stays under 4 kg.";

export async function* mockStream(signal: AbortSignal, failureRate: 0.15) {
  for (const word of REPLY.split(" ")) {
    if (signal.aborted) return;

    await new Promise((resolve) =>
      setTimeout(resolve, 40 + Math.random() * 80),
    );

    if (Math.random() < failureRate / 10) throw new Error("network failed");
    yield word + " ";
  }
}
