export type ApiMode = 'memory' | 'http';

export interface AppEnvironment {
  readonly production: boolean;
  readonly apiMode: ApiMode;
  /** '/api' in http mode, '' in memory mode. */
  readonly apiBaseUrl: string;
}