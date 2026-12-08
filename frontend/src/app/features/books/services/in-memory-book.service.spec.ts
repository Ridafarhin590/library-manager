import { TestBed } from '@angular/core/testing';
import { failure, setUpMemoryTest, value } from '../../../../testing/memory-test-setup';
import { InMemoryBookService } from './in-memory-book.service';

describe('InMemoryBookService', () => {
  let service: InMemoryBookService;

  beforeEach(() => {
    setUpMemoryTest();
    service = TestBed.inject(InMemoryBookService);
  });

  it('searches title or author, case does not matter', async () => {
    const page = await value(service.list({ q: 'NARAYAN', available: false, page: 0, size: 25, sort: { key: 'title', dir: 'asc' } }));
    expect(page.rows.map((b) => b.title)).toEqual(['Malgudi Days']);
  });

  it('available lists only books with a copy on the shelf', async () => {
    const page = await value(service.list({ q: '', available: true, page: 0, size: 25, sort: { key: 'id', dir: 'asc' } }));
    expect(page.rows.map((b) => b.id)).not.toContain(4);
    expect(page.total).toBe(5);
  });

  it('a new book has every copy available', async () => {
    const book = await value(service.create({ title: 'Gitanjali', author: 'Tagore', isbn: '9780000000099', totalCopies: 2 }));
    expect(book.available).toBe(2);
  });

  it('a taken ISBN gives DUPLICATE_ISBN', async () => {
    const error = await failure(service.create({ title: 'X', author: 'Y', isbn: '9780132350884', totalCopies: 1 }));
    expect(error.code).toBe('DUPLICATE_ISBN');
  });

  it('total copies cannot drop below the copies on loan', async () => {
    const error = await failure(
      service.update(4, { title: 'Wings of Fire', author: 'Kalam', isbn: '9780000000004', totalCopies: 0 }),
    );
    expect(error.code).toBe('TOTAL_COPIES_BELOW_ISSUED');
  });

  it('a book with copies on loan cannot be deleted', async () => {
    expect((await failure(service.remove(1))).code).toBe('BOOK_HAS_ACTIVE_LOANS');
  });

  it('setCategories replaces the categories; an unknown one gives 404', async () => {
    const book = await value(service.setCategories(6, [2, 1]));
    expect(book.categories.map((c) => c.name)).toEqual(['Fiction', 'History']);
    expect((await failure(service.setCategories(6, [99]))).code).toBe('RESOURCE_NOT_FOUND');
  });
});