export interface ApiErrorDetail {
  field: string;
  message: string;
}

export interface ApiResponseEnvelope<T> {
  status: boolean;
  message: string;
  data?: T;
  code?: string;
  errors?: ApiErrorDetail[];
  requestId?: string;
}

export class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public code?: string,
    public errors?: ApiErrorDetail[],
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

// Jobs and staff sessions share the Next.js API on the current origin.
const API_BASE = "/api/v1";

export async function apiFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<ApiResponseEnvelope<T> & { data: T }> {
  const url = `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  const payload = (await res.json()) as ApiResponseEnvelope<T>;

  if (!res.ok || !payload.status || payload.data === undefined) {
    throw new ApiClientError(
      res.status,
      payload.message || `Request failed with status ${res.status}`,
      payload.code,
      payload.errors,
    );
  }

  return payload as ApiResponseEnvelope<T> & { data: T };
}

