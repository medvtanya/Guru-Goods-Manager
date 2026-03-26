const BASE = "https://dummyjson.com";

function extractApiErrorMessage(data: unknown, status: number): string {
  if (typeof data === "object" && data !== null && "message" in data) {
    const m = (data as { message: unknown }).message;
    if (typeof m === "string") return m;
    if (Array.isArray(m) && m.every((x) => typeof x === "string")) {
      return m.join(", ");
    }
  }
  return `Ошибка ${status}`;
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit & { token?: string | null }
): Promise<T> {
  const { token, ...restInit } = init ?? {};
  const headers = new Headers(restInit.headers);
  if (!headers.has("Content-Type") && restInit.body) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const res = await fetch(`${BASE}${path}`, { ...restInit, headers });
  const data: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = extractApiErrorMessage(data, res.status);
    throw new Error(msg);
  }
  return data as T;
}
