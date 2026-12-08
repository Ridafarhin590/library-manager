import { type Observable, throwError } from 'rxjs';
import type { PageResponseDto } from '../../dto/page-response.dto';
import { ApiError } from '../services/api-error';
import type { PageQuery } from '../services/paging';

/** An error exactly like the backend's, for InMemory services. */
export function fail(status: number, code: string, message: string): Observable<never> {
  return throwError(() => new ApiError(status, code, message));
}

export function notFound(resource: string, id: number): Observable<never> {
  return fail(404, 'RESOURCE_NOT_FOUND', `${resource} with id ${id} was not found`);
}

type Sortable = string | number | null;

/** Sorts and cuts one page the way Spring Data does, and returns it in the server's page shape. */
export function pageOf<T, K extends string>(
  rows: readonly T[],
  query: PageQuery<K>,
  valueOf: (row: T, key: K) => Sortable,
): PageResponseDto<T> {
  const dir = query.sort.dir === 'asc' ? 1 : -1;
  const sorted = [...rows].sort((a, b) => dir * compare(valueOf(a, query.sort.key), valueOf(b, query.sort.key)));
  const start = query.page * query.size;
  const totalPages = Math.ceil(sorted.length / query.size);
  return {
    content: sorted.slice(start, start + query.size),
    page: query.page,
    size: query.size,
    totalElements: sorted.length,
    totalPages,
    last: query.page >= totalPages - 1,
  };
}

/** null sorts last, like PostgreSQL's default for ascending order. */
function compare(a: Sortable, b: Sortable): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), undefined, { sensitivity: 'base' });
}