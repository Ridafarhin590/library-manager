import type { PageResponseDto } from '../../dto/page-response.dto';

export interface Sort<K extends string> {
  readonly key: K;
  readonly dir: 'asc' | 'desc';
}

export interface PageQuery<K extends string> {
  /** From 0. */
  readonly page: number;
  /** 10, 25, 50 or 100 (the server caps it at 100). */
  readonly size: number;
  readonly sort: Sort<K>;
}

/** A page as screens read it. */
export interface Page<T> {
  readonly rows: readonly T[];
  readonly total: number;
  readonly page: number;
  readonly pages: number;
  readonly last: boolean;
}

export const DEFAULT_PAGE_SIZE = 25;

export function pageParams<K extends string>(q: PageQuery<K>): Record<string, string> {
  return { page: String(q.page), size: String(q.size), sort: `${q.sort.key},${q.sort.dir}` };
}

export function toPage<D, T>(dto: PageResponseDto<D>, row: (d: D) => T): Page<T> {
  return {
    rows: dto.content.map(row),
    total: dto.totalElements,
    page: dto.page,
    pages: dto.totalPages,
    last: dto.last,
  };
}