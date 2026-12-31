export const API_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:5001"
).replace(/\/+$/, "");

export const AUTH_URL = (
  process.env.NEXT_PUBLIC_APP_URL ||
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
  "http://localhost:3000"
).replace(/\/+$/, "");

interface ApiOptions {
  method?: string;
  body?: unknown;
  auth?: boolean;
  timeout?: number;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

export function clearApiToken() {
  cachedToken = null;
  tokenExpiresAt = 0;
}

function readTokenExpiry(token: string) {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" ? payload.exp * 1000 : Date.now() + 10 * 60 * 1000;
  } catch {
    return Date.now() + 5 * 60 * 1000;
  }
}

async function getAuthToken(force = false): Promise<string | null> {
  if (!force && cachedToken && Date.now() < tokenExpiresAt - 30_000) return cachedToken;
  try {
    const response = await fetch(`/api/auth/token`, {
      credentials: "include",
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { token?: string };
    if (!data.token) return null;
    cachedToken = data.token;
    tokenExpiresAt = readTokenExpiry(data.token);
    return cachedToken;
  } catch {
    return null;
  }
}

async function requestWithToken<T>(path: string, options: ApiOptions, forceToken = false): Promise<T> {
  const { method = "GET", body, auth = true, timeout = 15000, signal } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = await getAuthToken(forceToken);
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort);

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      credentials: "include",
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
      cache: "no-store",
    });
  } catch (error) {
    if ((error as Error).name === "AbortError") {
      throw new ApiError("Request timed out. Please try again.", 408);
    }
    throw new ApiError("Cannot reach the server. Check your connection and try again.", 0);
  } finally {
    clearTimeout(timeoutId);
    signal?.removeEventListener("abort", onAbort);
  }

  let data: Record<string, unknown> | null = null;
  try {
    data = (await response.json()) as Record<string, unknown>;
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      String(data?.message || `Request failed (${response.status})`),
      response.status,
      typeof data?.code === "string" ? data.code : undefined,
    );
  }
  return data as T;
}

export async function apiFetch<T = Record<string, unknown>>(
  path: string,
  options: ApiOptions = {},
): Promise<T> {
  try {
    return await requestWithToken<T>(path, options);
  } catch (error) {
    // Retry once with a fresh JWT if the backend rejected an expired token.
    if (error instanceof ApiError && error.status === 401 && options.auth !== false) {
      clearApiToken();
      return requestWithToken<T>(path, options, true);
    }
    throw error;
  }
}
