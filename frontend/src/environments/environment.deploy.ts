import type { AppEnvironment } from './environment.model';

/**
 * Deployed site (Vercel): the real API. The browser calls /api on the same site,
 * and vercel.json forwards /api/* to the backend on Render, so no CORS is needed.
 */
export const environment: AppEnvironment = {
  production: true,
  apiMode: 'http',
  apiBaseUrl: '/api',
};