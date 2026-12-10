import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_MODE } from '../services/api-config';
import { HttpAuthApi } from './http-auth-api';
import { InMemoryAuthApi } from './in-memory-auth-api';

export type Role = 'ADMIN' | 'LIBRARIAN';

/** Who is logged in, and until when. Kept by SessionService. */
export interface Session {
  readonly token: string;
  readonly username: string;
  readonly role: Role;
  readonly expiresAt: Date;
}

export interface LoginForm {
  readonly username: string;
  readonly password: string;
}

/** Login call. http mode → POST /api/v1/auth/login; memory mode → two sample accounts. */
@Injectable({
  providedIn: 'root',
  useFactory: () => (inject(API_MODE) === 'http' ? inject(HttpAuthApi) : inject(InMemoryAuthApi)),
})
export abstract class AuthApi {
  abstract login(form: LoginForm): Observable<Session>;
}