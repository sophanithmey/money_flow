import { NextResponse } from 'next/server';
import { ZodError } from 'zod';
import type { ApiFailure, ApiSuccess } from '@/types/api';

/** Consistent JSON envelopes for every Route Handler. */
export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json<ApiSuccess<T>>({ ok: true, data }, init);
}

export function fail(
  code: string,
  message: string,
  status = 400,
  details?: unknown,
) {
  return NextResponse.json<ApiFailure>(
    { ok: false, error: { code, message, details } },
    { status },
  );
}

/** Maps unknown errors to a safe response (no internals leaked). */
export function handleError(error: unknown) {
  if (error instanceof ZodError) {
    return fail('validation_error', 'Invalid request', 422, error.flatten());
  }
  console.error(error);
  return fail('internal_error', 'Something went wrong', 500);
}
