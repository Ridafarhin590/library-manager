import { pageParams } from '../../../core/services/paging';
import type { MemberBodyDto, MemberDto, MemberPatchDto, MemberStatusDto } from '../../../dto/member.dto';
import type { Member, MemberForm, MemberQuery, MemberStatus } from './member.service';

export function toMember(dto: MemberDto): Member {
  return {
    id: dto.id,
    name: dto.name,
    email: dto.email,
    phone: dto.phone,
    status: dto.status === 'ACTIVE' ? 'active' : 'inactive',
    created: new Date(dto.createdAt),
    updated: new Date(dto.updatedAt),
  };
}

export function toStatusDto(status: MemberStatus): MemberStatusDto {
  return status === 'active' ? 'ACTIVE' : 'INACTIVE';
}

/** POST and PUT body: strings trimmed, email lower-case, status only when the form has one. */
export function toMemberBody(form: MemberForm): MemberBodyDto {
  return {
    name: form.name.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
    ...(form.status ? { status: toStatusDto(form.status) } : {}),
  };
}

/** PATCH body: only the fields that were given. */
export function toMemberPatch(changes: Partial<MemberForm>): MemberPatchDto {
  return {
    ...(changes.name !== undefined ? { name: changes.name.trim() } : {}),
    ...(changes.email !== undefined ? { email: changes.email.trim().toLowerCase() } : {}),
    ...(changes.phone !== undefined ? { phone: changes.phone.trim() } : {}),
    ...(changes.status !== undefined ? { status: toStatusDto(changes.status) } : {}),
  };
}

/** q is left out when empty, never sent as ''. */
export function toMemberParams(query: MemberQuery): Record<string, string> {
  const q = query.q.trim();
  return { ...pageParams(query), ...(q ? { q } : {}) };
}