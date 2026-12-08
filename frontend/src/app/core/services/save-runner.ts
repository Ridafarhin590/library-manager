import { DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize, type Observable } from 'rxjs';
import { asApiError, type ApiError } from './api-error';

/**
 * Runs one write at a time: a second press while saving is ignored, so only one request is sent.
 * Create it in a store's field initializer. The call stops if the page is closed.
 */
export class SaveRunner {
  private readonly destroyRef = inject(DestroyRef);
  readonly saving = signal(false);

  run<T>(call: Observable<T>, done: (value: T) => void, failed: (error: ApiError) => void): void {
    if (this.saving()) return;
    this.saving.set(true);
    call
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({ next: done, error: (e: unknown) => failed(asApiError(e)) });
  }
}