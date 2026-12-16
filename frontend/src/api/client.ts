import type { ApiError } from "./types";
export const apiBaseUrl = () => (window.__CONFIG__?.API_URL || "/api").replace(/\/+$/, "");
export class ApiRequestError extends Error implements ApiError {
  constructor(
    public detail: string,
    public status?: number,
  ) {
    super(detail);
    this.name = "ApiRequestError";
  }
}
function errorMessage(detail: unknown, status: number) {
  if (typeof detail === "string" && detail) return detail;
  if (Array.isArray(detail)) {
    const messages = detail.map((e) => (typeof e?.msg === "string" ? e.msg : "")).filter(Boolean);
    if (messages.length) return messages.join(" ");
  }
  return "Request failed (" + status + "). Please try again.";
}
export async function apiFetchResponse<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ data: T; response: Response }> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(apiBaseUrl() + path, { ...init, headers });
  const body = await response.json().catch(() => null);
  if (!response.ok)
    throw new ApiRequestError(errorMessage(body?.detail, response.status), response.status);
  if (!body || typeof body !== "object")
    throw new ApiRequestError("The server returned an invalid response.");
  return { data: body as T, response };
}
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  return (await apiFetchResponse<T>(path, init)).data;
}
