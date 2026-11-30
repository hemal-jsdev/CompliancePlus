const buckets = new Map<string, number[]>();
const MAX_KEYS = 5_000;

export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    buckets.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.ceil((windowMs - (now - oldest)) / 1000) };
  }

  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > MAX_KEYS) prune(now, windowMs);
  return { allowed: true, retryAfterSeconds: 0 };
}

function prune(now: number, windowMs: number) {
  for (const [key, times] of buckets) {
    if (times.every((t) => now - t >= windowMs)) buckets.delete(key);
  }
}
