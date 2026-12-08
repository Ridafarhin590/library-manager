import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { errorWords } from '../../../core/services/api-error';
import { ListControls } from '../../../core/services/list-controls';
import { loadState } from '../../../core/services/load';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Book, BookService, type BookSortKey } from '../../books/services/book.service';
import { type Member, MemberService, type MemberSortKey } from '../../members/services/member.service';
import { type Loan, LoanService } from './loan.service';

const PICKER_SIZE = 10;

/** The Issue page: find a member, find a book that has a copy on the shelf, issue it. */
@Injectable()
export class IssueStore {
  private readonly loans = inject(LoanService);
  private readonly members = inject(MemberService);
  private readonly books = inject(BookService);
  private readonly saver = new SaveRunner();
  private readonly destroyRef = inject(DestroyRef);

  readonly memberSearch = new ListControls<MemberSortKey>({ key: 'name', dir: 'asc' });
  readonly bookSearch = new ListControls<BookSortKey>({ key: 'title', dir: 'asc' });

  readonly memberList = loadState(
    computed(() => ({
      q: this.memberSearch.q(),
      page: this.memberSearch.page(),
      size: PICKER_SIZE,
      sort: this.memberSearch.sort(),
      tries: this.memberSearch.tries(),
    })),
    ({ tries: _tries, ...q }) => this.members.list(q),
  );

  /** Only books with a copy on the shelf (backend gap 3: available=true). */
  readonly bookList = loadState(
    computed(() => ({
      q: this.bookSearch.q(),
      available: true,
      page: this.bookSearch.page(),
      size: PICKER_SIZE,
      sort: this.bookSearch.sort(),
      tries: this.bookSearch.tries(),
    })),
    ({ tries: _tries, ...q }) => this.books.list(q),
  );

  readonly member = signal<Member | null>(null);
  readonly book = signal<Book | null>(null);
  readonly saving = this.saver.saving;
  readonly error = signal<string | null>(null);
  readonly issued = signal<Loan | null>(null);
  readonly ready = computed(() => this.member() !== null && this.book() !== null);

  /** /loans?member=7 (from a member's page) picks that member. */
  pickMemberById(id: number): void {
    this.members
      .get(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({ next: (m) => this.member.set(m), error: () => this.member.set(null) });
  }

  pickMember(member: Member): void {
    this.member.set(member);
    this.issued.set(null);
    this.error.set(null);
  }

  pickBook(book: Book): void {
    this.book.set(book);
    this.issued.set(null);
    this.error.set(null);
  }

  issue(): void {
    const member = this.member();
    const book = this.book();
    if (!member || !book) return;
    this.error.set(null);
    this.issued.set(null);
    this.saver.run(
      this.loans.issue({ memberId: member.id, bookId: book.id }),
      (loan) => {
        this.issued.set(loan);
        this.book.set(null);
        this.bookSearch.retry(); // copies changed
      },
      // LOAN_LIMIT_REACHED, NO_COPIES_AVAILABLE, MEMBER_NOT_ELIGIBLE, BOOK_ALREADY_BORROWED, 404
      (e) => this.error.set(errorWords(e)),
    );
  }
}