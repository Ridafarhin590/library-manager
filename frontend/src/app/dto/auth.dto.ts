/** POST /api/v1/auth/login body. */
export interface LoginBodyDto {
  readonly username: string;
  readonly password: string;
}

export type RoleDto = 'ADMIN' | 'LIBRARIAN';

/** data of the login response. expiresAt is an ISO instant. */
export interface LoginResponseDto {
  readonly token: string;
  readonly tokenType: string;
  readonly expiresAt: string;
  readonly username: string;
  readonly role: RoleDto;
}