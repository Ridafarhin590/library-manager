import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import loanLimitFixture from '../../../testing/fixtures/loan-limit-reached.json';
import validationFixture from '../../../testing/fixtures/validation-failed.json';
import { ApiError } from '../services/api-error';
import { ToastService } from '../services/toast.service';
import { errorInterceptor, SHOWS_OWN_ERROR } from './error.interceptor';

describe('errorInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let toast: ToastService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    toast = TestBed.inject(ToastService);
  });

  afterEach(() => backend.verify());

  function callAndCatch(context?: HttpContext): () => ApiError | undefined {
    let caught: ApiError | undefined;
    http.get('/api/v1/loans', { context }).subscribe({ error: (e: ApiError) => (caught = e) });
    return () => caught;
  }

  it('turns a 409 body into an ApiError with its code and message', () => {
    const error = callAndCatch();
    backend.expectOne('/api/v1/loans').flush(loanLimitFixture, { status: 409, statusText: 'Conflict' });

    expect(error()).toBeInstanceOf(ApiError);
    expect(error()?.status).toBe(409);
    expect(error()?.code).toBe('LOAN_LIMIT_REACHED');
    expect(error()?.message).toBe(loanLimitFixture.message);
  });

  it('keeps the field errors of a 400', () => {
    const error = callAndCatch();
    backend.expectOne('/api/v1/loans').flush(validationFixture, { status: 400, statusText: 'Bad Request' });

    expect(error()?.code).toBe('VALIDATION_FAILED');
    expect(error()?.fieldErrors.map((f) => f.field)).toEqual(['email', 'phone']);
  });

  it('calls it NETWORK when there is no response at all', () => {
    const error = callAndCatch();
    backend.expectOne('/api/v1/loans').error(new ProgressEvent('error'), { status: 0 });

    expect(error()?.code).toBe('NETWORK');
  });

  it('calls it NETWORK when the proxy cannot reach the backend (504, no body)', () => {
    const error = callAndCatch();
    backend.expectOne('/api/v1/loans').flush(null, { status: 504, statusText: 'Gateway Timeout' });

    expect(error()?.code).toBe('NETWORK');
  });

  it('shows a toast by default', () => {
    callAndCatch();
    backend.expectOne('/api/v1/loans').flush(loanLimitFixture, { status: 409, statusText: 'Conflict' });

    expect(toast.toasts().map((t) => t.text)).toEqual([loanLimitFixture.message]);
  });

  it('shows no toast when the page shows the error itself', () => {
    callAndCatch(new HttpContext().set(SHOWS_OWN_ERROR, true));
    backend.expectOne('/api/v1/loans').flush(loanLimitFixture, { status: 409, statusText: 'Conflict' });

    expect(toast.toasts()).toEqual([]);
  });

  it('lets a success through untouched', () => {
    let body: unknown;
    http.get('/api/v1/loans').subscribe((b) => (body = b));
    backend.expectOne('/api/v1/loans').flush({ success: true });

    expect(body).toEqual({ success: true });
  });
});
