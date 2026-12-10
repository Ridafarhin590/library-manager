import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { failure, setUpMemoryTest, type TestClock, value } from '../../../testing/memory-test-setup';
import { SessionService } from '../../core/auth/session.service';

describe('SessionService (memory mode)', () => {
  let clock: TestClock;
  let session: SessionService;

  beforeEach(() => {
    localStorage.clear();
    clock = setUpMemoryTest();
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'login', children: [] }])] });
    session = TestBed.inject(SessionService);
  });

  it('starts logged out', () => {
    expect(session.isLoggedIn()).toBe(false);
    expect(session.token()).toBeNull();
  });

  it('a right password logs in, keeps the token and the role', async () => {
    await value(session.login({ username: ' Admin ', password: 'admin123' }));
    expect(session.isLoggedIn()).toBe(true);
    expect(session.username()).toBe('admin');
    expect(session.isAdmin()).toBe(true);
    expect(session.token()).toBe('memory-token-admin');
    expect(localStorage.getItem('lms.session')).toContain('memory-token-admin');
  });

  it('a wrong password gives BAD_CREDENTIALS and stays logged out', async () => {
    const error = await failure(session.login({ username: 'admin', password: 'nope' }));
    expect(error.status).toBe(401);
    expect(error.code).toBe('BAD_CREDENTIALS');
    expect(session.isLoggedIn()).toBe(false);
  });

  it('a librarian is not an admin', async () => {
    await value(session.login({ username: 'librarian', password: 'librarian123' }));
    expect(session.role()).toBe('LIBRARIAN');
    expect(session.isAdmin()).toBe(false);
  });

  it('an expired session is dropped', async () => {
    await value(session.login({ username: 'admin', password: 'admin123' }));
    clock.addDays(1);
    expect(session.isLoggedIn()).toBe(false);
    expect(session.token()).toBeNull();
    expect(localStorage.getItem('lms.session')).toBeNull();
  });

  it('logout clears the session', async () => {
    await value(session.login({ username: 'admin', password: 'admin123' }));
    session.logout();
    expect(session.isLoggedIn()).toBe(false);
  });
});