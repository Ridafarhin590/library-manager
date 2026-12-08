import { inject, Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';
import { LibraryWorld, type MemberRow } from '../../../core/seed/library-world';
import { fail, notFound, pageOf } from '../../../core/seed/memory-tools';
import { type Page, toPage } from '../../../core/services/paging';
import { toMember, toMemberBody, toMemberPatch } from './member-map';
import type { Member, MemberForm, MemberQuery, MemberService } from './member.service';

/** Same contract, same rules and the same error codes as the backend's MemberService. */
@Injectable({ providedIn: 'root' })
export class InMemoryMemberService implements MemberService {
  private readonly world = inject(LibraryWorld);

  list(query: MemberQuery): Observable<Page<Member>> {
    const q = query.q.trim().toLowerCase();
    const rows = this.world
      .activeMembers()
      .filter((m) => !q || m.name.toLowerCase().includes(q) || m.email.includes(q) || m.phone.includes(q));
    const page = pageOf(rows, query, (m, key) => m[key]);
    return of(toPage(page, toMember));
  }

  get(id: number): Observable<Member> {
    const member = this.world.member(id);
    return member ? of(toMember(member)) : notFound('Member', id);
  }

  create(form: MemberForm): Observable<Member> {
    const body = toMemberBody(form);
    if (this.world.emailTaken(body.email)) return duplicateEmail();
    return of(toMember(this.world.addMember({ name: body.name, email: body.email, phone: body.phone })));
  }

  update(id: number, form: MemberForm): Observable<Member> {
    if (!this.world.member(id)) return notFound('Member', id);
    const body = toMemberBody(form);
    if (this.world.emailTaken(body.email, id)) return duplicateEmail();
    return of(toMember(this.world.changeMember(id, body)));
  }

  patch(id: number, changes: Partial<MemberForm>): Observable<Member> {
    if (!this.world.member(id)) return notFound('Member', id);
    const body = toMemberPatch(changes);
    if (body.email !== undefined && this.world.emailTaken(body.email, id)) return duplicateEmail();
    return of(toMember(this.world.changeMember(id, body as Partial<MemberRow>)));
  }

  remove(id: number): Observable<void> {
    if (!this.world.member(id)) return notFound('Member', id);
    const holding = this.world.loans().filter((l) => l.memberId === id && l.status === 'ISSUED').length;
    if (holding > 0) {
      return fail(409, 'MEMBER_HAS_ACTIVE_LOANS', `Member ${id} still holds ${holding} book(s) and cannot be deleted`);
    }
    this.world.changeMember(id, { deleted: true });
    return of(undefined);
  }
}

function duplicateEmail(): Observable<never> {
  return fail(409, 'DUPLICATE_EMAIL', 'A member with this email already exists');
}