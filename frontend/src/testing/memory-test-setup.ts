import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, type Observable } from 'rxjs';
import { ApiError } from '../app/core/services/api-error';
import { type Clock, CLOCK } from '../app/core/services/clock.service';

/** A clock the spec can move forward. Starts on Monday 7 December 2026, 10:00. */
export class TestClock implements Clock {
  private current = new Date(2026, 11, 7, 10, 0);

  now(): Date {
    return new Date(this.current.getTime());
  }

  addDays(days: number): void {
    this.current = new Date(this.current.getFullYear(), this.current.getMonth(), this.current.getDate() + days, 10, 0);
  }
}

/** TestBed for InMemory services: a fresh LibraryWorld per spec and a fixed clock. */
export function setUpMemoryTest(): TestClock {
  const clock = new TestClock();
  TestBed.configureTestingModule({
    providers: [provideZonelessChangeDetection(), { provide: CLOCK, useValue: clock }],
  });
  return clock;
}

/** The value of a call that must succeed. */
export function value<T>(call: Observable<T>): Promise<T> {
  return firstValueFrom(call);
}

/** The ApiError of a call that must fail. */
export async function failure(call: Observable<unknown>): Promise<ApiError> {
  try {
    await firstValueFrom(call);
  } catch (e: unknown) {
    if (e instanceof ApiError) return e;
    throw e;
  }
  throw new Error('Expected the call to fail, but it succeeded');
}