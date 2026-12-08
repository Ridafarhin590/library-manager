import type { AppEnvironment } from './environment.model';

/** `ng serve --configuration local`: the real API on localhost:8080, through proxy.conf.json. */
export const environment: AppEnvironment = {
  production: false,
  apiMode: 'http',
  apiBaseUrl: '/api',
};