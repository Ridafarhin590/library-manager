import type { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import duplicateEmail from '../../../../testing/fixtures/duplicate-email.json';
import memberCreated from '../../../../testing/fixtures/member-created.json';
import hasLoans from '../../../../testing/fixtures/member-has-active-loans.json';
import memberOne from '../../../../testing/fixtures/member-one.json';
import memberPage from '../../../../testing/fixtures/member-page.json';
import notFound from '../../../../testing/fixtures/not-found.json';
import { CONFLICT, CREATED, NO_CONTENT, NOT_FOUND, setUpHttpTest } from '../../../../testing/http-test-setup';
import type { ApiError } from '../../../core/services/api-error';
import type { Page } from '../../../core/services/paging';
import { HttpMemberService } from './http-member.service';
import type { Member } from './member.service';

describe('HttpMemberService', () => {
  let service: HttpMemberService;
  let http: HttpTestingController;

  beforeEach(() => {
    http = setUpHttpTest();
    service = TestBed.inject(HttpMemberService);
  });

  afterEach(() => http.verify());

  it('list: sends page, size and sort and maps the page', () => {
    let page: Page<Member> | undefined;
    service.list({ q: '', page: 1, size: 25, sort: { key: 'name', dir: 'asc' } }).subscribe((p) => (page = p));

    const req = http.expectOne((r) => r.url === '/api/v1/members');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.get('size')).toBe('25');
    expect(req.request.params.get('sort')).toBe('name,asc');
    req.flush(memberPage);

    expect(page?.rows[0].name).toBe('Rahul Sharma');
    expect(page?.rows[0].status).toBe('active');
    expect(page?.total).toBe(1);
  });

  it('list: sends a trimmed q, and leaves it out when empty', () => {
    service.list({ q: ' rahul ', page: 0, size: 25, sort: { key: 'name', dir: 'asc' } }).subscribe();
    service.list({ q: '', page: 0, size: 25, sort: { key: 'name', dir: 'asc' } }).subscribe();
    const [withQ, withoutQ] = http.match((r) => r.url === '/api/v1/members');
    expect(withQ.request.params.get('q')).toBe('rahul');
    expect(withoutQ.request.params.has('q')).toBe(false);
    withQ.flush(memberPage);
    withoutQ.flush(memberPage);
  });

  it('get: maps one member', () => {
    let member: Member | undefined;
    service.get(1).subscribe((m) => (member = m));

    const req = http.expectOne('/api/v1/members/1');
    expect(req.request.method).toBe('GET');
    req.flush(memberOne);

    expect(member?.email).toBe('rahul@example.com');
    expect(member?.created).toBeInstanceOf(Date);
  });

  it('get: a 404 becomes RESOURCE_NOT_FOUND', () => {
    let error: ApiError | undefined;
    service.get(999).subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/members/999').flush(notFound, NOT_FOUND);
    expect(error?.code).toBe('RESOURCE_NOT_FOUND');
  });

  it('create: posts a trimmed body with a lower-case email and no status', () => {
    let member: Member | undefined;
    service
      .create({ name: '  Rahul Sharma ', email: ' Rahul@Example.COM ', phone: '9876543210', status: 'active' })
      .subscribe((m) => (member = m));

    const req = http.expectOne('/api/v1/members');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210' });
    req.flush(memberCreated, CREATED);

    expect(member?.id).toBe(1);
  });

  it('create: a 409 becomes DUPLICATE_EMAIL', () => {
    let error: ApiError | undefined;
    service.create({ name: 'A', email: 'a@b.com', phone: '9876543210' }).subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/members').flush(duplicateEmail, CONFLICT);
    expect(error?.code).toBe('DUPLICATE_EMAIL');
  });

  it('update: PUTs every field with the status in capitals', () => {
    service.update(1, { name: 'Rahul', email: 'rahul@example.com', phone: '9876543210', status: 'inactive' }).subscribe();

    const req = http.expectOne('/api/v1/members/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual({
      name: 'Rahul',
      email: 'rahul@example.com',
      phone: '9876543210',
      status: 'INACTIVE',
    });
    req.flush(memberOne);
  });

  it('patch: sends only the changed fields', () => {
    service.patch(1, { phone: ' 9123456780 ' }).subscribe();

    const req = http.expectOne('/api/v1/members/1');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ phone: '9123456780' });
    req.flush(memberOne);
  });

  it('remove: DELETE with no body, 204', () => {
    let done = false;
    service.remove(1).subscribe(() => (done = true));

    const req = http.expectOne('/api/v1/members/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, NO_CONTENT);

    expect(done).toBe(true);
  });

  it('remove: a member who holds books gives MEMBER_HAS_ACTIVE_LOANS', () => {
    let error: ApiError | undefined;
    service.remove(1).subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/members/1').flush(hasLoans, CONFLICT);
    expect(error?.code).toBe('MEMBER_HAS_ACTIVE_LOANS');
  });
});