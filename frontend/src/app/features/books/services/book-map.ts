import { pageParams } from '../../../core/services/paging';
import type { AssignCategoriesBodyDto, BookBodyDto, BookDto } from '../../../dto/book.dto';
import { toCategory } from '../../categories/services/category-map';
import type { Book, BookForm, BookQuery } from './book.service';

export function toBook(dto: BookDto): Book {
  return {
    id: dto.id,
    title: dto.title,
    author: dto.author,
    isbn: dto.isbn,
    total: dto.totalCopies,
    available: dto.availableCopies,
    categories: dto.categories.map(toCategory),
    created: new Date(dto.createdAt),
    updated: new Date(dto.updatedAt),
  };
}

/** Strings trimmed, ISBN upper-case (an ISBN-10 can end in X). */
export function toBookBody(form: BookForm): BookBodyDto {
  return {
    title: form.title.trim(),
    author: form.author.trim(),
    isbn: form.isbn.trim().toUpperCase(),
    totalCopies: form.totalCopies,
  };
}

export function toCategoriesBody(categoryIds: readonly number[]): AssignCategoriesBodyDto {
  return { categoryIds: [...new Set(categoryIds)] };
}

/** q and available are left out when not used, never sent as '' or false. */
export function toBookParams(query: BookQuery): Record<string, string> {
  const q = query.q.trim();
  return { ...pageParams(query), ...(q ? { q } : {}), ...(query.available ? { available: 'true' } : {}) };
}