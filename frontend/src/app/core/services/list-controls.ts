import { linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, map } from 'rxjs';
import type { Sort } from './paging';

/**
 * Search, paging, sort and retry for one list page. Create it in a store's field initializer.
 * The search text is sent 300 ms after the last key press, and a new search goes back to page 0.
 */
export class ListControls<K extends string> {
  private readonly typed = signal('');
  readonly q = toSignal(
    toObservable(this.typed).pipe(
      debounceTime(300),
      map((s) => s.trim()),
      distinctUntilChanged(),
    ),
    { initialValue: '' },
  );
  readonly page = linkedSignal({ source: this.q, computation: () => 0 });
  readonly sort;
  readonly tries = signal(0);

  constructor(firstSort: Sort<K>) {
    this.sort = signal<Sort<K>>(firstSort);
  }

  search(text: string): void {
    this.typed.set(text);
  }

  goTo(page: number): void {
    this.page.set(page);
  }

  /** Same column again flips the direction; a new column starts ascending. */
  sortBy(key: K): void {
    this.sort.update((s) => ({ key, dir: s.key === key && s.dir === 'asc' ? 'desc' : 'asc' }));
    this.page.set(0);
  }

  retry(): void {
    this.tries.update((n) => n + 1);
  }
}