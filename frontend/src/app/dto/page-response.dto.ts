/** This API says page/last, not 1LMS's pageNumber/isLast. */
export interface PageResponseDto<T> {
  readonly content: readonly T[];
  readonly page: number;
  readonly size: number;
  readonly totalElements: number;
  readonly totalPages: number;
  readonly last: boolean;
}