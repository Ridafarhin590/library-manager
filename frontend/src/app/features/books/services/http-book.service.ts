import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { SHOWS_OWN_ERROR } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL } from '../../../core/services/api-config';
import { unwrap } from '../../../core/services/api-unwrap';
import { API_KEYS } from '../../../core/services/keys';
import { type Page, toPage } from '../../../core/services/paging';
import type { ApiResponseDto } from '../../../dto/api-response.dto';
import type { BookDto } from '../../../dto/book.dto';
import type { PageResponseDto } from '../../../dto/page-response.dto';
import { toBook, toBookBody, toBookParams, toCategoriesBody } from './book-map';
// type-only import: the token imports this class, so a value import would be a cycle
import type { Book, BookForm, BookQuery, BookService } from './book.service';

@Injectable({ providedIn: 'root' })
export class HttpBookService implements BookService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly ownError = { context: new HttpContext().set(SHOWS_OWN_ERROR, true) };

  list(query: BookQuery): Observable<Page<Book>> {
    return this.http
      .get<ApiResponseDto<PageResponseDto<BookDto>>>(`${this.base}${API_KEYS.BOOKS.LIST}`, {
        params: toBookParams(query),
      })
      .pipe(unwrap(), map((page) => toPage(page, toBook)));
  }

  get(id: number): Observable<Book> {
    return this.http.get<ApiResponseDto<BookDto>>(`${this.base}${API_KEYS.BOOKS.ONE(id)}`).pipe(unwrap(), map(toBook));
  }

  create(form: BookForm): Observable<Book> {
    return this.http
      .post<ApiResponseDto<BookDto>>(`${this.base}${API_KEYS.BOOKS.LIST}`, toBookBody(form), this.ownError)
      .pipe(unwrap(), map(toBook));
  }

  update(id: number, form: BookForm): Observable<Book> {
    return this.http
      .put<ApiResponseDto<BookDto>>(`${this.base}${API_KEYS.BOOKS.ONE(id)}`, toBookBody(form), this.ownError)
      .pipe(unwrap(), map(toBook));
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}${API_KEYS.BOOKS.ONE(id)}`, this.ownError).pipe(map(() => undefined));
  }

  setCategories(id: number, categoryIds: readonly number[]): Observable<Book> {
    return this.http
      .put<ApiResponseDto<BookDto>>(
        `${this.base}${API_KEYS.BOOKS.CATEGORIES(id)}`,
        toCategoriesBody(categoryIds),
        this.ownError,
      )
      .pipe(unwrap(), map(toBook));
  }
}