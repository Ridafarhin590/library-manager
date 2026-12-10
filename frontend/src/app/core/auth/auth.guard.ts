import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { SessionService } from './session.service';

/** Pages behind login. Not logged in (or the token expired) → /login?returnUrl=<the page asked for>. */
export const authGuard: CanActivateFn = (_route, state) => {
  const session = inject(SessionService);
  if (session.isLoggedIn()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** The login page itself: already logged in → straight to the app. */
export const guestGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  return session.isLoggedIn() ? inject(Router).createUrlTree(['/members']) : true;
};