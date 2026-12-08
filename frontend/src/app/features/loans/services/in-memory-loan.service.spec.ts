import { TestBed } from '@angular/core/testing';
import { failure, setUpMemoryTest, type TestClock, value } from '../../../../testing/memory-test-setup';
import { LibraryWorld } from '../../../core/seed/library-world';
import { InMemoryLoanService } from './in-memory-loan.service';

/**
 * Sample data (library-world.ts): member 1 holds books 1 and 5, member 2 holds book 4 (its only
 * copy) and is 6 days late, member 4 is inactive, member 5 holds nothing.
 */
describe('InMemoryLoanService: the same rules and codes as the backend', () => {
  let service: InMemoryLoanService;
  let world: LibraryWorld;
  let clock: TestClock;

  beforeEach(() => {
    clock = setUpMemoryTest();
    service = TestBed.inject(InMemoryLoanService);
    world = TestBed.inject(LibraryWorld);
  });

  it('issues a book: due in 14 days, one copy fewer', async () => {
    const before = world.book(6)?.availableCopies ?? 0;
    const loan = await value(service.issue({ memberId: 5, bookId: 6 }));

    expect(loan.status).toBe('issued');
    expect(loan.issued).toEqual(new Date(2026, 11, 7));
    expect(loan.due).toEqual(new Date(2026, 11, 21));
    expect(world.book(6)?.availableCopies).toBe(before - 1);
  });

  it('rule 1: a fourth book gives LOAN_LIMIT_REACHED', async () => {
    await value(service.issue({ memberId: 1, bookId: 6 })); // member 1 now holds 3
    const error = await failure(service.issue({ memberId: 1, bookId: 3 }));
    expect(error.status).toBe(409);
    expect(error.code).toBe('LOAN_LIMIT_REACHED');
  });

  it('rule 2: no copies left gives NO_COPIES_AVAILABLE', async () => {
    const error = await failure(service.issue({ memberId: 5, bookId: 4 }));
    expect(error.code).toBe('NO_COPIES_AVAILABLE');
  });

  it('rule 3: an inactive member gives MEMBER_NOT_ELIGIBLE', async () => {
    const error = await failure(service.issue({ memberId: 4, bookId: 6 }));
    expect(error.code).toBe('MEMBER_NOT_ELIGIBLE');
  });

  it('rule 3: a deleted member gives MEMBER_NOT_ELIGIBLE', async () => {
    world.changeMember(5, { deleted: true });
    const error = await failure(service.issue({ memberId: 5, bookId: 6 }));
    expect(error.code).toBe('MEMBER_NOT_ELIGIBLE');
  });

  it('rule 4: the same book twice gives BOOK_ALREADY_BORROWED', async () => {
    const error = await failure(service.issue({ memberId: 1, bookId: 1 }));
    expect(error.code).toBe('BOOK_ALREADY_BORROWED');
  });

  it('unknown member or book gives RESOURCE_NOT_FOUND (404)', async () => {
    expect((await failure(service.issue({ memberId: 999, bookId: 1 }))).status).toBe(404);
    expect((await failure(service.issue({ memberId: 5, bookId: 999 }))).code).toBe('RESOURCE_NOT_FOUND');
  });

  it('rule 5: Rs 5 for every day late', async () => {
    const loan = await value(service.returnBook(3)); // member 2, due 6 days ago
    expect(loan.status).toBe('returned');
    expect(loan.fine).toBe(30);
    expect(loan.returned).toEqual(new Date(2026, 11, 7));
  });

  it('rule 5: returning on the due date is free', async () => {
    const issued = await value(service.issue({ memberId: 5, bookId: 6 }));
    clock.addDays(14);
    expect((await value(service.returnBook(issued.id))).fine).toBe(0);
  });

  it('rule 6: a return puts the copy back', async () => {
    await value(service.returnBook(3));
    expect(world.book(4)?.availableCopies).toBe(1);
  });

  it('returning twice gives LOAN_ALREADY_RETURNED', async () => {
    await value(service.returnBook(3));
    const error = await failure(service.returnBook(3));
    expect(error.code).toBe('LOAN_ALREADY_RETURNED');
  });

  it('forMember: status issued lists only the books held now', async () => {
    const all = await value(
      service.forMember(3, { page: 0, size: 25, sort: { key: 'issueDate', dir: 'desc' }, status: null }),
    );
    const now = await value(
      service.forMember(3, { page: 0, size: 25, sort: { key: 'issueDate', dir: 'desc' }, status: 'issued' }),
    );
    expect(all.total).toBe(1);
    expect(now.total).toBe(0);
  });

  it('forMember: an unknown member gives 404', async () => {
    const error = await failure(
      service.forMember(999, { page: 0, size: 25, sort: { key: 'id', dir: 'asc' }, status: null }),
    );
    expect(error.code).toBe('RESOURCE_NOT_FOUND');
  });
});