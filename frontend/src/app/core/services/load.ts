import type { Signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, type Observable, of, startWith, switchMap } from 'rxjs';
import { type ApiError, asApiError } from './api-error';

export type LoadState<T> =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly value: T }
  | { readonly status: 'failed'; readonly error: ApiError };

/**
 * Reads again every time `query` changes. switchMap cancels the call still running, so an older
 * answer never replaces a newer one. A null query means "nothing to read yet" and stays loading.
 * Call it in a store's field initializer (it needs an injection context).
 */
export function loadState<Q, T>(query: Signal<Q | null>, read: (q: Q) => Observable<T>): Signal<LoadState<T>> {
  return toSignal(
    toObservable(query).pipe(
      switchMap((q) =>
        q === null
          ? of<LoadState<T>>({ status: 'loading' })
          : read(q).pipe(
              map((value): LoadState<T> => ({ status: 'ready', value })),
              catchError((e: unknown) => of<LoadState<T>>({ status: 'failed', error: asApiError(e) })),
              startWith<LoadState<T>>({ status: 'loading' }),
            ),
      ),
    ),
    { initialValue: { status: 'loading' } },
  );
}

/** The value when ready, else null. */
export function valueOf<T>(state: LoadState<T>): T | null {
  return state.status === 'ready' ? state.value : null;
}