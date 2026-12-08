import { inject, Injectable } from '@angular/core';
import { type Observable, of } from 'rxjs';
import { LibraryWorld } from '../../../core/seed/library-world';
import { fail, pageOf } from '../../../core/seed/memory-tools';
import { type Page, type PageQuery, toPage } from '../../../core/services/paging';
import { toCategory, toCategoryBody } from './category-map';
import type { Category, CategoryService, CategorySortKey } from './category.service';

@Injectable({ providedIn: 'root' })
export class InMemoryCategoryService implements CategoryService {
  private readonly world = inject(LibraryWorld);

  list(query: PageQuery<CategorySortKey>): Observable<Page<Category>> {
    return of(toPage(pageOf(this.world.allCategories(), query, (c, key) => c[key]), toCategory));
  }

  create(name: string): Observable<Category> {
    const body = toCategoryBody(name);
    if (this.world.categoryNameTaken(body.name)) {
      return fail(409, 'DUPLICATE_CATEGORY', `Category '${body.name}' already exists`);
    }
    return of(toCategory(this.world.addCategory(body.name)));
  }
}