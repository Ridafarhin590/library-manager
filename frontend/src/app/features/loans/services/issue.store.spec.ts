import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import bookOne from '../../../../testing/fixtures/book-one.json';
import issuedLoan from '../../../../testing/fixtures/loan-issued.json';
import loanLimit from '../../../../testing/fixtures/loan-limit-reached.json';
import memberOne from '../../../../testing/fixtures/member-one.json';
import { CONFLICT, CREATED } from '../../../../testing/http-test-setup';
import { errorInterceptor } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL, API_MODE } from '../../../core/services/api-config';
import type { BookDto } from '../../../dto/book.dto';
import type { MemberDto } from '../../../dto/member.dto';
import { toBook } from '../../books/services/book-map';
import { toMember } from '../../members/services/member-map';
import { IssueStore } from './issue.store';

describe('IssueStore (http mode)', () => {
  let http: HttpTestingController;
  let store: IssueStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideHttpClient(withInterceptors([errorInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: '/api' },
        { provide: API_MODE, useValue: 'http' },
        IssueStore,
      ],
    });
    http = TestBed.inject(HttpTestingController);
    store = TestBed.inject(IssueStore);
    store.pickMember(toMember(memberOne.data as MemberDto));
    store.pickBook(toBook(bookOne.data as BookDto));
  });

  afterEach(() => http.verify());

  it('a second press while saving sends no second POST', () => {
    store.issue();
    store.issue();
    const req = http.expectOne('/api/v1/loans');
    expect(req.request.body).toEqual({ memberId: 1, bookId: 5 });
    req.flush(issuedLoan, CREATED);
    expect(store.issued()?.id).toBe(8);
    expect(store.saving()).toBe(false);
  });

  it('shows the business error near the button', () => {
    store.issue();
    http.expectOne('/api/v1/loans').flush(loanLimit, CONFLICT);
    expect(store.error()).toBe(loanLimit.message);
    expect(store.saving()).toBe(false);
  });
});