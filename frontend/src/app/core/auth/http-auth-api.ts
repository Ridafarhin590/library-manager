import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import type { ApiResponseDto } from '../../dto/api-response.dto';
import type { LoginResponseDto } from '../../dto/auth.dto';
import { SHOWS_OWN_ERROR } from '../interceptors/error.interceptor';
import { API_BASE_URL } from '../services/api-config';
import { unwrap } from '../services/api-unwrap';
import { API_KEYS } from '../services/keys';
// type-only import: the token imports this class, so a value import would be a cycle
import type { AuthApi, LoginForm, Session } from './auth-api';

@Injectable({ providedIn: 'root' })
export class HttpAuthApi implements AuthApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);

  login(form: LoginForm): Observable<Session> {
    return this.http
      .post<ApiResponseDto<LoginResponseDto>>(
        `${this.base}${API_KEYS.AUTH.LOGIN}`,
        { username: form.username.trim(), password: form.password },
        // the login page shows "Wrong username or password" itself
        { context: new HttpContext().set(SHOWS_OWN_ERROR, true) },
      )
      .pipe(unwrap(), map(toSession));
  }
}

export function toSession(dto: LoginResponseDto): Session {
  return { token: dto.token, username: dto.username, role: dto.role, expiresAt: new Date(dto.expiresAt) };
}