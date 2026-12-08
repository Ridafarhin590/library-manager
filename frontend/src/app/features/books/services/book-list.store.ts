import { computed, inject, Injectable, signal } from '@angular/core';
import { errorWords } from '../../../core/services/api-error';
import { ListControls } from '../../../core/services/list-controls';
import { loadState } from '../../../core/services/load';
import { DEFAULT_PAGE_SIZE } from '../../../core/services/paging';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Book, BookService, type BookSortKey } from './book.service';

@Injectable()
export class BookListStore {
  private readonly books = inject(BookService);
  private readonly deleting = new SaveRunner();
  readonly list = new ListControls<BookSortKey>({ key: 'title', dir: 'asc' });
  readonly onlyAvailable = signal(false);

  private readonly query = computed(() => ({
    q: this.list.q(),
    available: this.onlyAvailable(),
    page: this.list.page(),
    size: DEFAULT_PAGE_SIZE,
    sort: this.list.sort(),
    tries: this.list.tries(),
  }));

  /** A new search, sort or page cancels the call still running, so an old answer never shows. */
  readonly state = loadState(this.query, ({ tries: _tries, ...q }) => this.books.list(q));
  readonly busy = this.deleting.saving;
  /** BOOK_HAS_ACTIVE_LOANS and other delete errors. */
  readonly error = signal<string | null>(null);

  showOnlyAvailable(only: boolean): void {
    this.onlyAvailable.set(only);
    this.list.goTo(0);
  }

  remove(book: Book): void {
    this.error.set(null);
    this.deleting.run(
      this.books.remove(book.id),
      () => this.list.retry(),
      (e) => this.error.set(errorWords(e)),
    );
  }
}