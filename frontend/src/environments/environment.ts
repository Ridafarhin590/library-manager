import type { AppEnvironment } from './environment.model';

/** `ng serve`: InMemory services with sample data, no backend needed. */
export const environment: AppEnvironment = {
  production: false,
  apiMode: 'memory',
  apiBaseUrl: '',
};