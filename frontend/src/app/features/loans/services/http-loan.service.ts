import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { SHOWS_OWN_ERROR } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL } from '../../../core/services/api-config';
import { unwrap } from '../../../core/services/api-unwrap';
import { API_KEYS } from '../../../core/services/keys';
import { type Page, toPage } from '../../../core/services/paging';
import type { ApiResponseDto } from '../../../dto/api-response.dto';
import type { LoanDto } from '../../../dto/loan.dto';
import type { PageResponseDto } from '../../../dto/page-response.dto';
import { toIssueBody, toLoan, toLoanParams } from './loan-map';
// type-only import: the token imports this class, so a value import would be a cycle
import type { IssueAsk, Loan, LoanService, MemberLoansQuery } from './loan.service';

@Injectable({ providedIn: 'root' })
export class HttpLoanService implements LoanService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  /** Issue and return show their 409s on the page, not as a toast. */
  private readonly ownError = { context: new HttpContext().set(SHOWS_OWN_ERROR, true) };

  issue(ask: IssueAsk): Observable<Loan> {
    return this.http
      .post<ApiResponseDto<LoanDto>>(`${this.base}${API_KEYS.LOANS.LIST}`, toIssueBody(ask), this.ownError)
      .pipe(unwrap(), map(toLoan));
  }

  returnBook(id: number): Observable<Loan> {
    return this.http
      .post<ApiResponseDto<LoanDto>>(`${this.base}${API_KEYS.LOANS.RETURN(id)}`, null, this.ownError)
      .pipe(unwrap(), map(toLoan));
  }

  get(id: number): Observable<Loan> {
    return this.http.get<ApiResponseDto<LoanDto>>(`${this.base}${API_KEYS.LOANS.ONE(id)}`).pipe(unwrap(), map(toLoan));
  }

  forMember(memberId: number, query: MemberLoansQuery): Observable<Page<Loan>> {
    return this.http
      .get<ApiResponseDto<PageResponseDto<LoanDto>>>(`${this.base}${API_KEYS.MEMBERS.LOANS(memberId)}`, {
        params: toLoanParams(query),
      })
      .pipe(unwrap(), map((page) => toPage(page, toLoan)));
  }
}