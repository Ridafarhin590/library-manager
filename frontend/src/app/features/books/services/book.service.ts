import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_MODE } from '../../../core/services/api-config';
import type { Page, PageQuery } from '../../../core/services/paging';
import type { Category } from '../../categories/services/category.service';
import { HttpBookService } from './http-book.service';
import { InMemoryBookService } from './in-memory-book.service';

export type BookSortKey = 'id' | 'title' | 'author' | 'availableCopies' | 'createdAt';

/** A book as screens read it. */
export interface Book {
  readonly id: number;
  readonly title: string;
  readonly author: string;
  readonly isbn: string;
  readonly total: number;
  readonly available: number;
  readonly categories: readonly Category[];
  readonly created: Date;
  readonly updated: Date;
}

export interface BookForm {
  readonly title: string;
  readonly author: string;
  readonly isbn: string;
  readonly totalCopies: number;
}

export interface BookQuery extends PageQuery<BookSortKey> {
  /** Title or author contains this. '' lists every book. */
  readonly q: string;
  /** true: only books with at least one copy on the shelf. */
  readonly available: boolean;
}

@Injectable({
  providedIn: 'root',
  useFactory: () => (inject(API_MODE) === 'http' ? inject(HttpBookService) : inject(InMemoryBookService)),
})
export abstract class BookService {
  abstract list(query: BookQuery): Observable<Page<Book>>;
  abstract get(id: number): Observable<Book>;
  abstract create(form: BookForm): Observable<Book>;
  abstract update(id: number, form: BookForm): Observable<Book>;
  abstract remove(id: number): Observable<void>;
  /** Replaces the book's categories with exactly these. */
  abstract setCategories(id: number, categoryIds: readonly number[]): Observable<Book>;
}