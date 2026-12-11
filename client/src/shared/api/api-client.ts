const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:5000/api/v1";

type ApiOptions = RequestInit & {
  token?: string | null;
};

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "API_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

let currentAccessToken: string | null = null;
let refreshPromise: Promise<string | null> | null = null;
let onTokenRefreshed: ((token: string, user?: unknown) => void) | null = null;
let onAuthFailure: (() => void) | null = null;

export function setApiAccessToken(token: string | null) {
  currentAccessToken = token;
}

export function registerAuthHandlers(handlers: {
  onRefreshed: (token: string, user?: unknown) => void;
  onFailure: () => void;
}) {
  onTokenRefreshed = handlers.onRefreshed;
  onAuthFailure = handlers.onFailure;
}

async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
          method: "POST",
          credentials: "include",
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.data?.accessToken) {
          return null;
        }
        const nextToken = data.data.accessToken as string;
        currentAccessToken = nextToken;
        onTokenRefreshed?.(nextToken, data.data.user);
        return nextToken;
      } catch {
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function apiRequest<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const buildInit = (tokenToUse: string | null | undefined): RequestInit => {
    const headers = new Headers(options.headers);
    if (!headers.has("content-type") && options.body && !(options.body instanceof FormData)) {
      headers.set("content-type", "application/json");
    }
    if (tokenToUse) {
      headers.set("authorization", `Bearer ${tokenToUse}`);
    }
    return {
      ...options,
      headers,
      credentials: "include",
    };
  };

  const token = options.token !== undefined ? options.token : currentAccessToken;
  let response = await fetch(`${API_BASE_URL}${path}`, buildInit(token));

  const isAuthEndpoint =
    path === "/auth/refresh" || path === "/auth/login" || path === "/auth/register";

  if (response.status === 401 && !isAuthEndpoint) {
    const nextToken = await refreshAccessToken();
    if (nextToken) {
      response = await fetch(`${API_BASE_URL}${path}`, buildInit(nextToken));
    } else {
      currentAccessToken = null;
      onAuthFailure?.();
    }
  }

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || "Request failed",
      response.status,
      payload?.error?.code,
    );
  }

  return payload as T;
}
