import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { errorInterceptor } from '../interceptors/error.interceptor';
import { CLOCK } from '../services/clock.service';
import { AuthApi } from './auth-api';
import { authInterceptor } from './auth.interceptor';
import { SessionService } from './session.service';

describe('authInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let session: SessionService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: 'login', children: [] }]),
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: CLOCK, useValue: { now: () => new Date(2026, 11, 7, 10, 0) } },
        {
          provide: AuthApi,
          useValue: {
            login: () =>
              of({ token: 'abc.def.ghi', username: 'admin', role: 'ADMIN', expiresAt: new Date(2026, 11, 7, 11, 0) }),
          },
        },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    session = TestBed.inject(SessionService);
    session.login({ username: 'admin', password: 'x' }).subscribe();
  });

  afterEach(() => backend.verify());

  it('adds the Bearer token to API calls', () => {
    http.get('/api/v1/books').subscribe();
    const req = backend.expectOne('/api/v1/books');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc.def.ghi');
    req.flush({});
  });

  it('sends no token with the login call', () => {
    http.post('/api/v1/auth/login', {}).subscribe();
    const req = backend.expectOne('/api/v1/auth/login');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('a 401 logs the user out', () => {
    http.get('/api/v1/books').subscribe({ error: () => undefined });
    backend
      .expectOne('/api/v1/books')
      .flush({ status: 401, code: 'TOKEN_EXPIRED', message: 'Your session has expired' }, { status: 401, statusText: 'Unauthorized' });
    expect(session.isLoggedIn()).toBe(false);
  });

  it('a 403 keeps the user logged in', () => {
    http.delete('/api/v1/books/1').subscribe({ error: () => undefined });
    backend
      .expectOne('/api/v1/books/1')
      .flush({ status: 403, code: 'FORBIDDEN', message: 'You do not have permission' }, { status: 403, statusText: 'Forbidden' });
    expect(session.isLoggedIn()).toBe(true);
  });
});