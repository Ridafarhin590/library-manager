import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';
import type { ApiMode } from '../../../environments/environment.model';

/** '/api' in http mode. Every Http service builds its URLs from this. */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl,
});

/** Picks the Http or the InMemory implementation of every service token. */
export const API_MODE = new InjectionToken<ApiMode>('API_MODE', {
  providedIn: 'root',
  factory: () => environment.apiMode,
});