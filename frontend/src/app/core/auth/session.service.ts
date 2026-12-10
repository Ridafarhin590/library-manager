import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { type Observable, tap } from 'rxjs';
import { CLOCK } from '../services/clock.service';
import { AuthApi, type LoginForm, type Session } from './auth-api';

const STORAGE_KEY = 'lms.session';

/**
 * The logged-in user. The token is kept in localStorage so a page reload stays logged in;
 * an expired session is dropped. The auth interceptor reads token(), the guard reads isLoggedIn().
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly api = inject(AuthApi);
  private readonly clock = inject(CLOCK);
  private readonly router = inject(Router);

  private readonly current = signal<Session | null>(this.restore());

  readonly session = this.current.asReadonly();
  readonly username = computed(() => this.current()?.username ?? null);
  readonly role = computed(() => this.current()?.role ?? null);
  readonly isAdmin = computed(() => this.current()?.role === 'ADMIN');

  /** True while a session exists and has not expired. */
  isLoggedIn(): boolean {
    const s = this.current();
    if (s === null) return false;
    if (s.expiresAt.getTime() <= this.clock.now().getTime()) {
      this.clear();
      return false;
    }
    return true;
  }

  /** The token to send, or null when not logged in or expired. */
  token(): string | null {
    return this.isLoggedIn() ? (this.current()?.token ?? null) : null;
  }

  login(form: LoginForm): Observable<Session> {
    return this.api.login(form).pipe(tap((s) => this.save(s)));
  }

  /** Clears the session and goes to the login page; returnUrl brings the user back after logging in. */
  logout(returnUrl?: string): void {
    this.clear();
    void this.router.navigate(['/login'], returnUrl ? { queryParams: { returnUrl } } : {});
  }

  private save(s: Session): void {
    this.current.set(s);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, expiresAt: s.expiresAt.toISOString() }));
    } catch {
      // storage blocked: the session still lives until the page is reloaded
    }
  }

  private clear(): void {
    this.current.set(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // nothing stored
    }
  }

  private restore(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const stored = JSON.parse(raw) as Omit<Session, 'expiresAt'> & { expiresAt: string };
      const session: Session = { ...stored, expiresAt: new Date(stored.expiresAt) };
      return session.expiresAt.getTime() > this.clock.now().getTime() ? session : null;
    } catch {
      return null;
    }
  }
}