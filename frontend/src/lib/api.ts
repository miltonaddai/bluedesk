export class ApiError extends Error {
  status: number;
  /** Messages keyed by form field, when the server rejected specific fields. */
  fields: Record<string, string | undefined>;
  constructor(message: string, status = 0, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const UNREACHABLE = "Can't reach the Bluedesk server. Check that it's running, then try again.";

export async function api<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, { method, headers: body === undefined ? undefined : { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError(UNREACHABLE);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || !data) throw new ApiError(data?.error ?? UNREACHABLE, data ? res.status : 0, data?.errors);
  return data as T;
}

export const messageOf = (err: unknown) => (err instanceof Error ? err.message : "Something went wrong. Try again.");
