import type { FieldViolationDto } from '../../dto/api-response.dto';

/** Every failed call becomes this. Pages and stores never see HttpErrorResponse. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fieldErrors: readonly FieldViolationDto[] = [],
    readonly requestId: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/** What a person reads. Codes not listed show the server's message, which names the record. */
const WORDS: Readonly<Record<string, string>> = {
  NETWORK: "Can't reach the server. Check that the backend is running.",
  INTERNAL_ERROR: 'Something went wrong, please try again.',
  MEMBER_NOT_ELIGIBLE: 'This member is inactive and cannot borrow books.',
  DATA_CONFLICT: 'This was changed at the same time, please try again.',
  CONCURRENT_UPDATE: 'This was changed at the same time, please reload and try again.',
};

export function errorWords(e: ApiError): string {
  return WORDS[e.code] ?? e.message;
}

export function asApiError(e: unknown): ApiError {
  return e instanceof ApiError ? e : new ApiError(0, 'UNKNOWN', 'Something went wrong.');
}

/** fieldErrors as { field: message }, for forms. */
export function fieldMessages(e: ApiError): Readonly<Record<string, string>> {
  return Object.fromEntries(e.fieldErrors.map((f) => [f.field, f.message]));
}