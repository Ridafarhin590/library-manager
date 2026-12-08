import { TestBed } from '@angular/core/testing';
import { failure, setUpMemoryTest, value } from '../../../../testing/memory-test-setup';
import { InMemoryMemberService } from './in-memory-member.service';

describe('InMemoryMemberService', () => {
  let service: InMemoryMemberService;

  beforeEach(() => {
    setUpMemoryTest();
    service = TestBed.inject(InMemoryMemberService);
  });

  it('lists a sorted, paged list', async () => {
    const page = await value(service.list({ q: '', page: 0, size: 2, sort: { key: 'name', dir: 'asc' } }));
    expect(page.rows.map((m) => m.name)).toEqual(['Amit Verma', 'Karan Mehta']);
    expect(page.total).toBe(5);
    expect(page.pages).toBe(3);
    expect(page.last).toBe(false);
  });

  it('searches name, email or phone', async () => {
    const byName = await value(service.list({ q: 'priya', page: 0, size: 25, sort: { key: 'id', dir: 'asc' } }));
    const byPhone = await value(service.list({ q: '99887', page: 0, size: 25, sort: { key: 'id', dir: 'asc' } }));
    expect(byName.rows.map((m) => m.name)).toEqual(['Priya Nair']);
    expect(byPhone.rows.map((m) => m.name)).toEqual(['Amit Verma']);
  });

  it('creates a member with a lower-case email', async () => {
    const member = await value(service.create({ name: 'New One', email: 'New@Mail.com', phone: '9000000001' }));
    expect(member.email).toBe('new@mail.com');
    expect(member.status).toBe('active');
  });

  it('a taken email gives DUPLICATE_EMAIL', async () => {
    const error = await failure(service.create({ name: 'X', email: 'RAHUL@example.com', phone: '9000000001' }));
    expect(error.code).toBe('DUPLICATE_EMAIL');
  });

  it('patch changes only the given field', async () => {
    const member = await value(service.patch(2, { status: 'inactive' }));
    expect(member.status).toBe('inactive');
    expect(member.name).toBe('Priya Nair');
  });

  it('a member who holds books cannot be deleted', async () => {
    const error = await failure(service.remove(1));
    expect(error.code).toBe('MEMBER_HAS_ACTIVE_LOANS');
  });

  it('a deleted member is gone from get and list', async () => {
    await value(service.remove(5));
    expect((await failure(service.get(5))).code).toBe('RESOURCE_NOT_FOUND');
    expect((await value(service.list({ q: '', page: 0, size: 25, sort: { key: 'id', dir: 'asc' } }))).total).toBe(4);
  });
});