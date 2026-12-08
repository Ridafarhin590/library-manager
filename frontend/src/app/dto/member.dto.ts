export type MemberStatusDto = 'ACTIVE' | 'INACTIVE';

export interface MemberDto {
  readonly id: number;
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly status: MemberStatusDto;
  readonly createdAt: string;
  readonly updatedAt: string;
}

/** POST (no status) and PUT (status required). */
export interface MemberBodyDto {
  readonly name: string;
  readonly email: string;
  readonly phone: string;
  readonly status?: MemberStatusDto;
}

/** PATCH: only what changes. */
export type MemberPatchDto = Partial<MemberBodyDto>;