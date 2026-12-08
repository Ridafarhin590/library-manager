import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Injector, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import bookPage from '../../../../testing/fixtures/book-page.json';
import { errorInterceptor } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL, API_MODE } from '../../../core/services/api-config';
import { BookListStore } from './book-list.store';

describe('BookListStore (http mode)', () => {
  let http: HttpTestingController;
  let store: BookListStore;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: API_MODE, useValue: 'http' },
        BookListStore,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(Injector).get(BookListStore);
    store.state(); // start reading
    TestBed.tick();
  });

  afterEach(() => {
    http.verify();
    vi.useRealTimers();
  });

  const books = () => http.match((r) => r.url === '/api/v1/books');

  it('reads the first page on open', () => {
    const [first] = books();
    expect(first.request.params.get('sort')).toBe('title,asc');
    first.flush(bookPage);
    TestBed.tick();
    expect(store.state().status).toBe('ready');
  });

  it('typing fast sends one request, 300 ms after the last key, and cancels the old one', () => {
    const [first] = books();
    for (const text of ['c', 'cl', 'cle', 'clean']) {
      store.list.search(text);
      TestBed.tick();
      vi.advanceTimersByTime(100);
    }
    expect(books()).toEqual([]); // nothing new yet: still typing
    vi.advanceTimersByTime(300);
    TestBed.tick();

    const searches = books();
    expect(searches.length).toBe(1);
    expect(searches[0].request.params.get('q')).toBe('clean');
    expect(first.cancelled).toBe(true); // the older answer can never show
    searches[0].flush(bookPage);
  });

  it('a new sort goes back to page 0', () => {
    books()[0].flush(bookPage);
    store.list.goTo(2);
    TestBed.tick();
    books()[0].flush(bookPage);
    store.list.sortBy('author');
    TestBed.tick();
    const [req] = books();
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('sort')).toBe('author,asc');
    req.flush(bookPage);
  });
});