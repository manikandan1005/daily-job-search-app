import { NextResponse } from "next/server";

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessBody<T> {
  status: true;
  message: string;
  data: T;
}

export interface ApiErrorBody {
  status: false;
  message: string;
  code?: string;
  errors?: ApiFieldError[];
  requestId?: string;
}

export function ok<T>(message: string, data: T, statusCode = 200): NextResponse<ApiSuccessBody<T>> {
  return NextResponse.json({ status: true, message, data }, { status: statusCode });
}

export function created<T>(message: string, data: T): NextResponse<ApiSuccessBody<T>> {
  return ok(message, data, 201);
}

export function fail(
  statusCode: number,
  message: string,
  options?: {
    code?: string;
    errors?: ApiFieldError[];
    requestId?: string;
  },
): NextResponse<ApiErrorBody> {
  const body: ApiErrorBody = {
    status: false,
    message,
    ...(options?.code ? { code: options.code } : {}),
    ...(options?.errors?.length ? { errors: options.errors } : {}),
    ...(options?.requestId ? { requestId: options.requestId } : {}),
  };

  return NextResponse.json(body, { status: statusCode });
}

