import type { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import alreadyReturned from '../../../../testing/fixtures/loan-already-returned.json';
import issuedLoan from '../../../../testing/fixtures/loan-issued.json';
import loanLimit from '../../../../testing/fixtures/loan-limit-reached.json';
import emptyLoanPage from '../../../../testing/fixtures/loan-page-empty.json';
import returnedLoan from '../../../../testing/fixtures/loan-returned.json';
import { CONFLICT, CREATED, setUpHttpTest } from '../../../../testing/http-test-setup';
import type { ApiError } from '../../../core/services/api-error';
import { ToastService } from '../../../core/services/toast.service';
import { HttpLoanService } from './http-loan.service';
import type { Loan } from './loan.service';

describe('HttpLoanService', () => {
  let service: HttpLoanService;
  let http: HttpTestingController;

  beforeEach(() => {
    http = setUpHttpTest();
    service = TestBed.inject(HttpLoanService);
  });

  afterEach(() => http.verify());

  it('issue: posts memberId and bookId and maps the loan', () => {
    let loan: Loan | undefined;
    service.issue({ memberId: 7, bookId: 12 }).subscribe((l) => (loan = l));

    const req = http.expectOne('/api/v1/loans');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ memberId: 7, bookId: 12 });
    req.flush(issuedLoan, CREATED);

    expect(loan?.status).toBe('issued');
    expect(loan?.due.getDate()).toBe(21);
    expect(loan?.returned).toBeNull();
  });

  it('issue: a 409 becomes an ApiError with its code, and no toast (the page shows it)', () => {
    let error: ApiError | undefined;
    service.issue({ memberId: 7, bookId: 12 }).subscribe({ error: (e: ApiError) => (error = e) });

    http.expectOne('/api/v1/loans').flush(loanLimit, CONFLICT);

    expect(error?.code).toBe('LOAN_LIMIT_REACHED');
    expect(TestBed.inject(ToastService).toasts()).toEqual([]);
  });

  it('returnBook: posts no body and maps the return date and fine', () => {
    let loan: Loan | undefined;
    service.returnBook(8).subscribe((l) => (loan = l));

    const req = http.expectOne('/api/v1/loans/8/return');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toBeNull();
    req.flush(returnedLoan);

    expect(loan?.status).toBe('returned');
    expect(loan?.returned?.getDate()).toBe(27);
    expect(loan?.fine).toBe(30);
  });

  it('returnBook: returning twice gives LOAN_ALREADY_RETURNED', () => {
    let error: ApiError | undefined;
    service.returnBook(8).subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/loans/8/return').flush(alreadyReturned, CONFLICT);
    expect(error?.code).toBe('LOAN_ALREADY_RETURNED');
  });

  it('get: maps one loan', () => {
    let loan: Loan | undefined;
    service.get(8).subscribe((l) => (loan = l));
    const req = http.expectOne('/api/v1/loans/8');
    expect(req.request.method).toBe('GET');
    req.flush(issuedLoan);
    expect(loan?.bookTitle).toBe('Godaan');
  });

  it('forMember: sends status only when one is asked for', () => {
    service.forMember(7, { page: 0, size: 25, sort: { key: 'issueDate', dir: 'desc' }, status: null }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/v1/members/7/loans');
    expect(req.request.params.has('status')).toBe(false);
    expect(req.request.params.get('sort')).toBe('issueDate,desc');
    req.flush(emptyLoanPage);
  });

  it('forMember: sends ISSUED for the books held now', () => {
    service.forMember(7, { page: 0, size: 25, sort: { key: 'dueDate', dir: 'asc' }, status: 'issued' }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/v1/members/7/loans');
    expect(req.request.params.get('status')).toBe('ISSUED');
    req.flush(emptyLoanPage);
  });
});