import { InjectionToken } from '@angular/core';

export interface Clock {
  now(): Date;
}

/** The only reader of the current time. Specs replace it with a fixed date. */
export const CLOCK = new InjectionToken<Clock>('CLOCK', {
  providedIn: 'root',
  factory: () => ({ now: () => new Date() }),
});