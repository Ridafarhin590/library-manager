import { inject, Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';
import { type BookRow, LibraryWorld } from '../../../core/seed/library-world';
import { fail, notFound, pageOf } from '../../../core/seed/memory-tools';
import { type Page, toPage } from '../../../core/services/paging';
import { toBook, toBookBody, toCategoriesBody } from './book-map';
import type { Book, BookForm, BookQuery, BookService, BookSortKey } from './book.service';

/** Same contract, same rules and the same error codes as the backend's BookService. */
@Injectable({ providedIn: 'root' })
export class InMemoryBookService implements BookService {
  private readonly world = inject(LibraryWorld);

  list(query: BookQuery): Observable<Page<Book>> {
    const q = query.q.trim().toLowerCase();
    if (q.length > 100) return fail(400, 'VALIDATION_FAILED', 'q must be at most 100 characters');
    const rows = this.world
      .activeBooks()
      .filter((b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))
      .filter((b) => !query.available || b.availableCopies > 0);
    const page = pageOf(rows, query, sortValue);
    return of(toPage({ ...page, content: page.content.map((b) => this.world.bookDto(b)) }, toBook));
  }

  get(id: number): Observable<Book> {
    const book = this.world.book(id);
    return book ? of(this.toBook(book)) : notFound('Book', id);
  }

  create(form: BookForm): Observable<Book> {
    const body = toBookBody(form);
    if (this.world.isbnTaken(body.isbn)) return duplicateIsbn();
    return of(this.toBook(this.world.addBook(body)));
  }

  /** Copies on loan stay on loan: available moves by the same amount as total. */
  update(id: number, form: BookForm): Observable<Book> {
    const book = this.world.book(id);
    if (!book) return notFound('Book', id);
    const body = toBookBody(form);
    if (this.world.isbnTaken(body.isbn, id)) return duplicateIsbn();
    const issued = book.totalCopies - book.availableCopies;
    if (body.totalCopies < issued) {
      return fail(
        409,
        'TOTAL_COPIES_BELOW_ISSUED',
        `Book ${id} has ${issued} copies on loan; totalCopies cannot be less than that`,
      );
    }
    return of(this.toBook(this.world.changeBook(id, { ...body, availableCopies: body.totalCopies - issued })));
  }

  remove(id: number): Observable<void> {
    const book = this.world.book(id);
    if (!book) return notFound('Book', id);
    const issued = book.totalCopies - book.availableCopies;
    if (issued > 0) {
      return fail(409, 'BOOK_HAS_ACTIVE_LOANS', `Book ${id} has ${issued} copies on loan and cannot be deleted`);
    }
    this.world.changeBook(id, { deleted: true });
    return of(undefined);
  }

  setCategories(id: number, categoryIds: readonly number[]): Observable<Book> {
    if (!this.world.book(id)) return notFound('Book', id);
    const ids = toCategoriesBody(categoryIds).categoryIds;
    if (ids.length === 0) return fail(400, 'VALIDATION_FAILED', 'categoryIds must contain at least 1 id');
    const missing = ids.find((c) => !this.world.category(c));
    if (missing !== undefined) return notFound('Category', missing);
    return of(this.toBook(this.world.changeBook(id, { categoryIds: ids })));
  }

  private toBook(row: BookRow): Book {
    return toBook(this.world.bookDto(row));
  }
}

function sortValue(b: BookRow, key: BookSortKey): string | number {
  return b[key];
}

function duplicateIsbn(): Observable<never> {
  return fail(409, 'DUPLICATE_ISBN', 'A book with this ISBN already exists');
}