import type { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../services/api-error';
import { API_KEYS } from '../services/keys';
import { SessionService } from './session.service';

/**
 * Adds "Authorization: Bearer <token>" to every API call except login.
 * A 401 on any other call (no token, bad token, expired token) logs the user out and opens the login page.
 * Runs before errorInterceptor on the way out, so on the way back it already sees an ApiError.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(SessionService);
  const router = inject(Router);
  const isLogin = req.url.endsWith(API_KEYS.AUTH.LOGIN);
  const token = isLogin ? null : session.token();
  const sent = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(sent).pipe(
    catchError((e: unknown) => {
      if (!isLogin && e instanceof ApiError && e.status === 401) {
        session.logout(router.url);
      }
      return throwError(() => e);
    }),
  );
};