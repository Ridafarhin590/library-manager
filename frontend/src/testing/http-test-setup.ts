import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { errorInterceptor } from '../app/core/interceptors/error.interceptor';
import { API_BASE_URL } from '../app/core/services/api-config';

/** TestBed for an Http service: the real error interceptor, a fake backend, base URL '/api'. */
export function setUpHttpTest(): HttpTestingController {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideHttpClient(withInterceptors([errorInterceptor])),
      provideHttpClientTesting(),
      { provide: API_BASE_URL, useValue: '/api' },
    ],
  });
  return TestBed.inject(HttpTestingController);
}

export const CONFLICT = { status: 409, statusText: 'Conflict' };
export const NOT_FOUND = { status: 404, statusText: 'Not Found' };
export const BAD_REQUEST = { status: 400, statusText: 'Bad Request' };
export const CREATED = { status: 201, statusText: 'Created' };
export const NO_CONTENT = { status: 204, statusText: 'No Content' };