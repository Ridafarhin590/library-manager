import type { HttpInterceptorFn } from '@angular/common/http';

/** The backend logs this id on every line of the call, so a failure can be traced. */
export const requestIdInterceptor: HttpInterceptorFn = (req, next) =>
  next(req.clone({ setHeaders: { 'X-Request-Id': crypto.randomUUID() } }));
