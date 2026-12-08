import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "./token-storage";
import {
  ApiError,
  type CurrentUser,
  type ProblemDetails,
  type TokenRequest,
  type TokenResponse,
} from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5134";

export interface ApiFetchOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  skipAuth?: boolean;
}

async function parseErrorResponse(response: Response): Promise<ApiError> {
  let problem: ProblemDetails | undefined;
  let message = `Request failed with status ${response.status}`;

  try {
    const text = await response.text();
    if (text) {
      problem = JSON.parse(text) as ProblemDetails;
      message =
        problem.detail ||
        problem.error ||
        problem.title ||
        message;
    }
  } catch {
    // Non-JSON error body
  }

  return new ApiError(message, response.status, problem);
}

export async function apiFetch<T>(
  path: string,
  options: ApiFetchOptions = {},
): Promise<T> {
  const { body, headers: customHeaders, skipAuth = false, ...rest } = options;

  const headers = new Headers(customHeaders);
  if (body !== undefined && !(body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }

  if (!skipAuth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const url = path.startsWith("http") ? path : `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...rest,
    headers,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
          ? body
          : JSON.stringify(body),
  });

  if (response.status === 401 && !skipAuth) {
    clearAccessToken();
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}

export async function callService<T>(
  service: string,
  method: string,
  args: Record<string, unknown> = {},
  signature?: string,
): Promise<T> {
  const query = signature ? `?signature=${encodeURIComponent(signature)}` : "";
  return apiFetch<T>(`/api/services/${encodeURIComponent(service)}/${encodeURIComponent(method)}${query}`, {
    method: "POST",
    body: args,
  });
}

export const authApi = {
  async login(credentials: TokenRequest): Promise<TokenResponse> {
    const token = await apiFetch<TokenResponse>("/api/auth/token", {
      method: "POST",
      body: credentials,
      skipAuth: true,
    });
    setAccessToken(token.accessToken, token.expiresIn);
    return token;
  },

  async refresh(): Promise<TokenResponse> {
    const token = await apiFetch<TokenResponse>("/api/auth/refresh", {
      method: "POST",
    });
    setAccessToken(token.accessToken, token.expiresIn);
    return token;
  },

  async me(): Promise<CurrentUser> {
    return apiFetch<CurrentUser>("/api/auth/me", { method: "GET" });
  },

  logout(): void {
    clearAccessToken();
  },
};
