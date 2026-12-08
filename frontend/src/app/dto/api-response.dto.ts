/** Every success body, except DELETE (204, no body). */
export interface ApiResponseDto<T> {
  readonly success: true;
  readonly message: string;
  readonly data: T;
  readonly timestamp: string;
}

/** Every error, any status. NOT wrapped in ApiResponseDto. */
export interface ApiErrorDto {
  readonly timestamp: string;
  readonly status: number;
  readonly error: string;
  readonly code: string;
  readonly message: string;
  readonly path: string;
  /** Left out when empty. */
  readonly fieldErrors?: readonly FieldViolationDto[];
}

export interface FieldViolationDto {
  readonly field: string;
  readonly message: string;
}