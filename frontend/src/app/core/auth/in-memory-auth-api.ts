import { inject, Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';
import { CLOCK } from '../services/clock.service';
import { fail } from '../seed/memory-tools';
import type { AuthApi, LoginForm, Role, Session } from './auth-api';

/** Sample accounts for memory mode only. The real backend keeps users in the users table. */
export const SAMPLE_ACCOUNTS: readonly { username: string; password: string; role: Role }[] = [
  { username: 'admin', password: 'admin123', role: 'ADMIN' },
  { username: 'librarian', password: 'librarian123', role: 'LIBRARIAN' },
];

const SESSION_MINUTES = 60;

/** Same answers as POST /api/v1/auth/login, without a server. The token is a placeholder: nothing reads it. */
@Injectable({ providedIn: 'root' })
export class InMemoryAuthApi implements AuthApi {
  private readonly clock = inject(CLOCK);

  login(form: LoginForm): Observable<Session> {
    const username = form.username.trim().toLowerCase();
    const account = SAMPLE_ACCOUNTS.find((a) => a.username === username && a.password === form.password);
    if (!account) return fail(401, 'BAD_CREDENTIALS', 'Wrong username or password');
    const expiresAt = new Date(this.clock.now().getTime() + SESSION_MINUTES * 60_000);
    return of({ token: `memory-token-${account.username}`, username: account.username, role: account.role, expiresAt });
  }
}