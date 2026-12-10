import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { type ActivatedRouteSnapshot, provideRouter, type RouterStateSnapshot, UrlTree } from '@angular/router';
import { of } from 'rxjs';
import { CLOCK } from '../services/clock.service';
import { AuthApi } from './auth-api';
import { authGuard } from './auth.guard';
import { SessionService } from './session.service';

describe('authGuard', () => {
  const run = (url: string) =>
    TestBed.runInInjectionContext(() => authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'login', children: [] }]),
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 7, 10, 0) } },
        {
          provide: AuthApi,
          useValue: { login: () => of({ token: 't', username: 'admin', role: 'ADMIN', expiresAt: new Date(2026, 11, 7, 11, 0) }) },
        },
      ],
    });
  });

  it('sends a logged-out user to /login with the page asked for', () => {
    const result = run('/books');
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/login?returnUrl=%2Fbooks');
  });

  it('lets a logged-in user through', () => {
    TestBed.inject(SessionService).login({ username: 'admin', password: 'x' }).subscribe();
    expect(run('/books')).toBe(true);
  });
});