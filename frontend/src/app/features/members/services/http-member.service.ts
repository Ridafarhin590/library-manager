import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { SHOWS_OWN_ERROR } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL } from '../../../core/services/api-config';
import { unwrap } from '../../../core/services/api-unwrap';
import { API_KEYS } from '../../../core/services/keys';
import { type Page, toPage } from '../../../core/services/paging';
import type { ApiResponseDto } from '../../../dto/api-response.dto';
import type { MemberDto } from '../../../dto/member.dto';
import type { PageResponseDto } from '../../../dto/page-response.dto';
import { toMember, toMemberBody, toMemberParams, toMemberPatch } from './member-map';
// type-only import: the token imports this class, so a value import would be a cycle
import type { Member, MemberForm, MemberQuery, MemberService } from './member.service';

@Injectable({ providedIn: 'root' })
export class HttpMemberService implements MemberService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  /** Form pages show field errors and DUPLICATE_EMAIL themselves, not as a toast. */
  private readonly ownError = { context: new HttpContext().set(SHOWS_OWN_ERROR, true) };

  list(query: MemberQuery): Observable<Page<Member>> {
    return this.http
      .get<ApiResponseDto<PageResponseDto<MemberDto>>>(`${this.base}${API_KEYS.MEMBERS.LIST}`, {
        params: toMemberParams(query),
      })
      .pipe(unwrap(), map((page) => toPage(page, toMember)));
  }

  get(id: number): Observable<Member> {
    return this.http
      .get<ApiResponseDto<MemberDto>>(`${this.base}${API_KEYS.MEMBERS.ONE(id)}`)
      .pipe(unwrap(), map(toMember));
  }

  create(form: MemberForm): Observable<Member> {
    const { name, email, phone } = toMemberBody(form);
    return this.http
      .post<ApiResponseDto<MemberDto>>(`${this.base}${API_KEYS.MEMBERS.LIST}`, { name, email, phone }, this.ownError)
      .pipe(unwrap(), map(toMember));
  }

  update(id: number, form: MemberForm): Observable<Member> {
    return this.http
      .put<ApiResponseDto<MemberDto>>(`${this.base}${API_KEYS.MEMBERS.ONE(id)}`, toMemberBody(form), this.ownError)
      .pipe(unwrap(), map(toMember));
  }

  patch(id: number, changes: Partial<MemberForm>): Observable<Member> {
    return this.http
      .patch<ApiResponseDto<MemberDto>>(`${this.base}${API_KEYS.MEMBERS.ONE(id)}`, toMemberPatch(changes), this.ownError)
      .pipe(unwrap(), map(toMember));
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}${API_KEYS.MEMBERS.ONE(id)}`, this.ownError).pipe(map(() => undefined));
  }
}