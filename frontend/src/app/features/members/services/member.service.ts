import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_MODE } from '../../../core/services/api-config';
import type { Page, PageQuery } from '../../../core/services/paging';
import { HttpMemberService } from './http-member.service';
import { InMemoryMemberService } from './in-memory-member.service';

export type MemberStatus = 'active' | 'inactive';
export type MemberSortKey = 'id' | 'name' | 'createdAt';

/** A member as screens read it. */
export interface Member {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly status: MemberStatus;
  readonly created: Date;
  readonly updated: Date;
}

export interface MemberQuery extends PageQuery<MemberSortKey> {
  /** Name, email or phone contains this. '' lists every member. */
  readonly q: string;
}

/** What the member form holds. status is needed for update (PUT), not for create. */
export interface MemberForm {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly status?: MemberStatus;
}

@Injectable({
  providedIn: 'root',
  useFactory: () => (inject(API_MODE) === 'http' ? inject(HttpMemberService) : inject(InMemoryMemberService)),
})
export abstract class MemberService {
  abstract list(query: MemberQuery): Observable<Page<Member>>;
  abstract get(id: number): Observable<Member>;
  abstract create(form: MemberForm): Observable<Member>;
  /** PUT: every field, status included. */
  abstract update(id: number, form: MemberForm): Observable<Member>;
  /** PATCH: only the changed fields. */
  abstract patch(id: number, changes: Partial<MemberForm>): Observable<Member>;
  abstract remove(id: number): Observable<void>;
}