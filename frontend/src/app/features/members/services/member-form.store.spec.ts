import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CLOCK } from '../../../core/services/clock.service';
import { TestClock } from '../../../../testing/memory-test-setup';
import { MemberFormStore } from './member-form.store';

describe('MemberFormStore (memory mode)', () => {
  let store: MemberFormStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), { provide: CLOCK, useValue: new TestClock() }, MemberFormStore],
    });
    store = TestBed.inject(MemberFormStore);
    store.open(null);
  });

  it('puts DUPLICATE_EMAIL under the email field', () => {
    store.save({ name: 'X', email: 'rahul@example.com', phone: '9000000001' }, () => undefined);
    expect(store.fieldErrors()['email']).toBe('A member with this email already exists');
    expect(store.error()).toBeNull();
  });

  it('a new member is saved and handed back', () => {
    let id = 0;
    store.save({ name: 'New One', email: 'new@mail.com', phone: '9000000001' }, (m) => (id = m.id));
    expect(id).toBeGreaterThan(0);
  });
});