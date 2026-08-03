import { getIdToken } from "firebase/auth";
import { env } from "../config/env";
import { getFirebaseServices } from "../services/firebase";

interface ApiErrorBody {
  message?: string;
  errors?: unknown;
}

async function parseJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  return text ? (JSON.parse(text) as T) : ({} as T);
}

async function getAuthToken(): Promise<string | null> {
  const { auth } = getFirebaseServices();
  if (!auth || !auth.currentUser) return null;
  return getIdToken(auth.currentUser);
}

function buildHeaders(initHeaders: HeadersInit | undefined, token: string | null) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (initHeaders) {
    if (initHeaders instanceof Headers) {
      initHeaders.forEach((value, key) => {
        headers[key] = value;
      });
    } else if (Array.isArray(initHeaders)) {
      initHeaders.forEach(([key, value]) => {
        headers[key] = value;
      });
    } else {
      for (const key of Object.keys(initHeaders)) {
        const value = initHeaders[key as keyof typeof initHeaders];
        if (typeof value === "string") {
          headers[key] = value;
        }
      }
    }
  }

  return headers;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const token = await getAuthToken();
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    headers: buildHeaders(init.headers, token),
  });

  if (!response.ok) {
    const body = await parseJson<ApiErrorBody>(response);
    throw new Error(body.message ?? "Request failed");
  }

  return parseJson<T>(response);
}

export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const token = await getAuthToken();
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    body: formData,
    method: "POST",
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  });

  if (!response.ok) {
    const body = await parseJson<ApiErrorBody>(response);
    throw new Error(body.message ?? "Upload failed");
  }

  return parseJson<T>(response);
}
