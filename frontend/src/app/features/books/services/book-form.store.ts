import { computed, inject, Injectable, signal } from '@angular/core';
import { type ApiError, errorWords, fieldMessages } from '../../../core/services/api-error';
import { loadState } from '../../../core/services/load';
import { SaveRunner } from '../../../core/services/save-runner';
import { CategoryService } from '../../categories/services/category.service';
import { type Book, type BookForm, BookService } from './book.service';

/** Create (POST) or edit (PUT) one book, and set its categories. */
@Injectable()
export class BookFormStore {
  private readonly books = inject(BookService);
  private readonly categoryService = inject(CategoryService);
  private readonly saver = new SaveRunner();

  /** null: a new book. */
  private readonly id = signal<number | null>(null);
  private readonly tries = signal(0);
  readonly editing = computed(() => this.id() !== null);

  readonly state = loadState(
    computed(() => {
      const id = this.id();
      return id === null ? null : { id, tries: this.tries() };
    }),
    ({ id }) => this.books.get(id),
  );

  /** Every category, for the check boxes (the server caps a page at 100). */
  readonly categories = loadState(
    computed(() => (this.editing() ? { page: 0, size: 100, sort: { key: 'name' as const, dir: 'asc' as const } } : null)),
    (q) => this.categoryService.list(q),
  );

  readonly saving = this.saver.saving;
  readonly error = signal<string | null>(null);
  readonly fieldErrors = signal<Readonly<Record<string, string>>>({});
  readonly categoriesSaved = signal(false);

  open(id: number | null): void {
    this.id.set(id);
  }

  reload(): void {
    this.tries.update((n) => n + 1);
  }

  save(form: BookForm, done: (book: Book) => void): void {
    this.clearMessages();
    const id = this.id();
    const call = id === null ? this.books.create(form) : this.books.update(id, form);
    this.saver.run(call, done, (e) => this.showError(e));
  }

  setCategories(categoryIds: readonly number[]): void {
    const id = this.id();
    if (id === null) return;
    this.clearMessages();
    this.saver.run(
      this.books.setCategories(id, categoryIds),
      () => {
        this.categoriesSaved.set(true);
        this.reload();
      },
      (e) => this.showError(e),
    );
  }

  private clearMessages(): void {
    this.error.set(null);
    this.fieldErrors.set({});
    this.categoriesSaved.set(false);
  }

  private showError(e: ApiError): void {
    if (e.code === 'VALIDATION_FAILED' && e.fieldErrors.length > 0) this.fieldErrors.set(fieldMessages(e));
    else if (e.code === 'DUPLICATE_ISBN') this.fieldErrors.set({ isbn: e.message });
    else if (e.code === 'TOTAL_COPIES_BELOW_ISSUED') this.fieldErrors.set({ totalCopies: e.message });
    else {
      this.error.set(errorWords(e));
      // Someone else changed the book at the same time: show the message, then read it again.
      if (e.code === 'CONCURRENT_UPDATE') this.reload();
    }
  }
}