import { HttpContextToken, HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import type { ApiErrorDto } from '../../dto/api-response.dto';
import { ApiError, errorWords } from '../services/api-error';
import { ToastService } from '../services/toast.service';

/** Set on a request whose page shows the error itself: no toast. */
export const SHOWS_OWN_ERROR = new HttpContextToken<boolean>(() => false);

/** Turns every HttpErrorResponse into an ApiError, and shows a toast unless the page handles it. */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  return next(req).pipe(
    catchError((e: unknown) => {
      if (!(e instanceof HttpErrorResponse)) return throwError(() => e);
      const body = isErrorBody(e.error) ? e.error : null;
      const error = new ApiError(
        e.status,
        isUnreachable(e.status, body) ? 'NETWORK' : (body?.code ?? 'UNKNOWN'),
        body?.message ?? 'Something went wrong, please try again.',
        body?.fieldErrors ?? [],
        e.headers.get('X-Request-Id') ?? req.headers.get('X-Request-Id'),
      );
      if (!req.context.get(SHOWS_OWN_ERROR)) toast.show(errorWords(error), 'danger');
      return throwError(() => error);
    }),
  );
};

/** The body is ApiErrorDto only when the backend answered; a proxy or network error has none. */
function isErrorBody(body: unknown): body is Partial<ApiErrorDto> {
  return typeof body === 'object' && body !== null && 'code' in body;
}

/**
 * No answer from the backend: 0 when the browser gets no response, and 502/503/504 with no
 * ApiErrorDto body when the dev server's proxy cannot reach localhost:8080.
 */
function isUnreachable(status: number, body: Partial<ApiErrorDto> | null): boolean {
  return status === 0 || (body === null && (status === 502 || status === 503 || status === 504));
}
