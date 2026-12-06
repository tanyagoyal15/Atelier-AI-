// Scale a vector to length 1. After this, cosine similarity = dot product.
export function normalize(v: number[]): number[] {
  let sum = 0;
  for (const x of v) sum += x * x;
  const len = Math.sqrt(sum);
  return len === 0 ? v : v.map((x) => x / len);
}

// For normalized vectors: 1 = same meaning, ~0 = unrelated
export function dot(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}
