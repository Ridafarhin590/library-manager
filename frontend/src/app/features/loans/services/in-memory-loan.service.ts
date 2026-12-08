import { inject, Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';
import { LibraryWorld, LOAN_RULES } from '../../../core/seed/library-world';
import { fail, notFound, pageOf } from '../../../core/seed/memory-tools';
import { CLOCK } from '../../../core/services/clock.service';
import { formatDay, parseDay } from '../../../core/services/dates';
import { type Page, toPage } from '../../../core/services/paging';
import { toLoan } from './loan-map';
import type { IssueAsk, Loan, LoanService, MemberLoansQuery } from './loan.service';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Same rules and the same error codes as the backend's LoanService. The checks run in the same
 * order as issueBook(), so both modes give the same error for the same request.
 */
@Injectable({ providedIn: 'root' })
export class InMemoryLoanService implements LoanService {
  private readonly world = inject(LibraryWorld);
  private readonly clock = inject(CLOCK);

  issue(ask: IssueAsk): Observable<Loan> {
    const member = this.world.memberEvenDeleted(ask.memberId);
    if (!member) return notFound('Member', ask.memberId);
    if (member.deleted || member.status !== 'ACTIVE') {
      return fail(409, 'MEMBER_NOT_ELIGIBLE', `Member ${member.id} is deleted or inactive and cannot borrow books`);
    }
    const book = this.world.book(ask.bookId);
    if (!book) return notFound('Book', ask.bookId);

    const holding = this.world.loans().filter((l) => l.memberId === member.id && l.status === 'ISSUED');
    if (holding.some((l) => l.bookId === book.id)) {
      return fail(409, 'BOOK_ALREADY_BORROWED', `Member ${member.id} already has book ${book.id} on loan`);
    }
    if (holding.length >= LOAN_RULES.maxActiveLoans) {
      return fail(
        409,
        'LOAN_LIMIT_REACHED',
        `Member ${member.id} already holds ${holding.length} books (limit ${LOAN_RULES.maxActiveLoans})`,
      );
    }
    if (book.availableCopies <= 0) {
      return fail(409, 'NO_COPIES_AVAILABLE', `No copies of book ${book.id} are available right now`);
    }
    return of(toLoan(this.world.addLoan(member.id, book.id, this.clock.now())));
  }

  /** Rs 5 for every day after the due date; returning on the due date is free. */
  returnBook(id: number): Observable<Loan> {
    const loan = this.world.loan(id);
    if (!loan) return notFound('Loan', id);
    if (loan.status === 'RETURNED') {
      return fail(409, 'LOAN_ALREADY_RETURNED', `Loan ${id} was already returned on ${loan.returnDate}`);
    }
    const now = this.clock.now();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const daysLate = Math.round((today.getTime() - parseDay(loan.dueDate).getTime()) / DAY_MS);
    const fine = daysLate > 0 ? daysLate * LOAN_RULES.finePerDay : 0;
    return of(toLoan(this.world.closeLoan(id, formatDay(today), fine)));
  }

  get(id: number): Observable<Loan> {
    const loan = this.world.loan(id);
    return loan ? of(toLoan(loan)) : notFound('Loan', id);
  }

  /** History of a deleted member stays readable, like the backend. */
  forMember(memberId: number, query: MemberLoansQuery): Observable<Page<Loan>> {
    if (!this.world.memberEvenDeleted(memberId)) return notFound('Member', memberId);
    const wanted = query.status === null ? null : query.status === 'issued' ? 'ISSUED' : 'RETURNED';
    const rows = this.world.loans().filter((l) => l.memberId === memberId && (wanted === null || l.status === wanted));
    return of(toPage(pageOf(rows, query, (l, key) => l[key]), toLoan));
  }
}