const store = new Map<string, { at: number; data: unknown }>();
const TTL_MS = 45_000;

export function getCached<T>(key: string): T | undefined {
  const row = store.get(key);
  if (!row) return undefined;
  if (Date.now() - row.at > TTL_MS) {
    store.delete(key);
    return undefined;
  }
  return row.data as T;
}

export function setCached(key: string, data: unknown) {
  store.set(key, { at: Date.now(), data });
}
