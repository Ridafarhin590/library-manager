import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_MODE } from '../../../core/services/api-config';
import type { Page, PageQuery } from '../../../core/services/paging';
import { HttpCategoryService } from './http-category.service';
import { InMemoryCategoryService } from './in-memory-category.service';

export type CategorySortKey = 'id' | 'name';

/** A category as screens read it. */
export interface Category {
  readonly id: number;
  readonly name: string;
}

@Injectable({
  providedIn: 'root',
  useFactory: () => (inject(API_MODE) === 'http' ? inject(HttpCategoryService) : inject(InMemoryCategoryService)),
})
export abstract class CategoryService {
  abstract list(query: PageQuery<CategorySortKey>): Observable<Page<Category>>;
  abstract create(name: string): Observable<Category>;
}