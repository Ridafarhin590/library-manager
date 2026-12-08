import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_MODE } from '../../../core/services/api-config';
import type { Page, PageQuery } from '../../../core/services/paging';
import { HttpLoanService } from './http-loan.service';
import { InMemoryLoanService } from './in-memory-loan.service';

export type LoanStatus = 'issued' | 'returned';
export type LoanSortKey = 'id' | 'issueDate' | 'dueDate' | 'returnDate';

/** A loan as screens read it. */
export interface Loan {
  readonly id: number;
  readonly memberId: number;
  readonly bookId: number;
  readonly bookTitle: string;
  readonly bookIsbn: string;
  readonly issued: Date;
  readonly due: Date;
  readonly returned: Date | null;
  /** Rupees. */
  readonly fine: number;
  readonly status: LoanStatus;
}

export interface IssueAsk {
  readonly memberId: number;
  readonly bookId: number;
}

export interface MemberLoansQuery extends PageQuery<LoanSortKey> {
  /** null: full history. */
  readonly status: LoanStatus | null;
}

@Injectable({
  providedIn: 'root',
  useFactory: () => (inject(API_MODE) === 'http' ? inject(HttpLoanService) : inject(InMemoryLoanService)),
})
export abstract class LoanService {
  abstract issue(ask: IssueAsk): Observable<Loan>;
  abstract returnBook(id: number): Observable<Loan>;
  abstract get(id: number): Observable<Loan>;
  abstract forMember(memberId: number, query: MemberLoansQuery): Observable<Page<Loan>>;
}