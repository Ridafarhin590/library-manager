import type { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import bookOne from '../../../../testing/fixtures/book-one.json';
import bookPage from '../../../../testing/fixtures/book-page.json';
import duplicateIsbn from '../../../../testing/fixtures/duplicate-isbn.json';
import invalidSort from '../../../../testing/fixtures/invalid-sort.json';
import { BAD_REQUEST, CONFLICT, CREATED, NO_CONTENT, setUpHttpTest } from '../../../../testing/http-test-setup';
import type { ApiError } from '../../../core/services/api-error';
import type { Page } from '../../../core/services/paging';
import type { Book } from './book.service';
import { HttpBookService } from './http-book.service';

describe('HttpBookService', () => {
  let service: HttpBookService;
  let http: HttpTestingController;

  beforeEach(() => {
    http = setUpHttpTest();
    service = TestBed.inject(HttpBookService);
  });

  afterEach(() => http.verify());

  it('list: leaves q out when the search is empty', () => {
    service.list({ q: '   ', available: false, page: 0, size: 25, sort: { key: 'title', dir: 'asc' } }).subscribe();

    const req = http.expectOne((r) => r.url === '/api/v1/books');
    expect(req.request.params.has('q')).toBe(false);
    expect(req.request.params.get('sort')).toBe('title,asc');
    req.flush(bookPage);
  });

  it('list: sends a trimmed q and maps copies and categories', () => {
    let page: Page<Book> | undefined;
    service.list({ q: ' clean ', available: false, page: 0, size: 25, sort: { key: 'title', dir: 'asc' } }).subscribe((p) => (page = p));

    const req = http.expectOne((r) => r.url === '/api/v1/books');
    expect(req.request.params.get('q')).toBe('clean');
    req.flush(bookPage);

    const book = page?.rows[0];
    expect(book?.total).toBe(4);
    expect(book?.available).toBe(3);
    expect(book?.categories.map((c) => c.name)).toEqual(['Science']);
  });

  it('list: sends available=true only when asked', () => {
    service.list({ q: '', available: true, page: 0, size: 25, sort: { key: 'title', dir: 'asc' } }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/v1/books');
    expect(req.request.params.get('available')).toBe('true');
    req.flush(bookPage);
  });

  it('list: a bad sort becomes INVALID_SORT_FIELD', () => {
    let error: ApiError | undefined;
    service.list({ q: '', available: false, page: 0, size: 25, sort: { key: 'title', dir: 'asc' } })
      .subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne((r) => r.url === '/api/v1/books').flush(invalidSort, BAD_REQUEST);
    expect(error?.code).toBe('INVALID_SORT_FIELD');
  });

  it('get: maps one book', () => {
    let book: Book | undefined;
    service.get(5).subscribe((b) => (book = b));
    const req = http.expectOne('/api/v1/books/5');
    expect(req.request.method).toBe('GET');
    req.flush(bookOne);
    expect(book?.title).toBe('Clean Code');
  });

  it('create: posts a trimmed body with an upper-case ISBN', () => {
    service.create({ title: ' Clean Code ', author: 'Robert C. Martin', isbn: ' 013235088x ', totalCopies: 4 }).subscribe();

    const req = http.expectOne('/api/v1/books');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      title: 'Clean Code',
      author: 'Robert C. Martin',
      isbn: '013235088X',
      totalCopies: 4,
    });
    req.flush(bookOne, CREATED);
  });

  it('create: a 409 becomes DUPLICATE_ISBN', () => {
    let error: ApiError | undefined;
    service
      .create({ title: 'A', author: 'B', isbn: '9780132350884', totalCopies: 1 })
      .subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/books').flush(duplicateIsbn, CONFLICT);
    expect(error?.code).toBe('DUPLICATE_ISBN');
  });

  it('update: PUTs the full book', () => {
    service.update(5, { title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', totalCopies: 6 }).subscribe();
    const req = http.expectOne('/api/v1/books/5');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body.totalCopies).toBe(6);
    req.flush(bookOne);
  });

  it('remove: DELETE, 204', () => {
    let done = false;
    service.remove(5).subscribe(() => (done = true));
    const req = http.expectOne('/api/v1/books/5');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, NO_CONTENT);
    expect(done).toBe(true);
  });

  it('setCategories: PUTs the ids once each', () => {
    service.setCategories(5, [3, 1, 3]).subscribe();
    const req = http.expectOne('/api/v1/books/5/categories');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({ categoryIds: [3, 1] });
    req.flush(bookOne);
  });
});