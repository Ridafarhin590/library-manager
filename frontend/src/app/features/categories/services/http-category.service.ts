import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, type Observable } from 'rxjs';
import { SHOWS_OWN_ERROR } from '../../../core/interceptors/error.interceptor';
import { API_BASE_URL } from '../../../core/services/api-config';
import { unwrap } from '../../../core/services/api-unwrap';
import { API_KEYS } from '../../../core/services/keys';
import { type Page, type PageQuery, pageParams, toPage } from '../../../core/services/paging';
import type { ApiResponseDto } from '../../../dto/api-response.dto';
import type { CategoryDto } from '../../../dto/category.dto';
import type { PageResponseDto } from '../../../dto/page-response.dto';
import { toCategory, toCategoryBody } from './category-map';
// type-only import: the token imports this class, so a value import would be a cycle
import type { Category, CategoryService, CategorySortKey } from './category.service';

@Injectable({ providedIn: 'root' })
export class HttpCategoryService implements CategoryService {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE_URL);
  private readonly ownError = { context: new HttpContext().set(SHOWS_OWN_ERROR, true) };

  list(query: PageQuery<CategorySortKey>): Observable<Page<Category>> {
    return this.http
      .get<ApiResponseDto<PageResponseDto<CategoryDto>>>(`${this.base}${API_KEYS.CATEGORIES.LIST}`, {
        params: pageParams(query),
      })
      .pipe(unwrap(), map((page) => toPage(page, toCategory)));
  }

  create(name: string): Observable<Category> {
    return this.http
      .post<ApiResponseDto<CategoryDto>>(`${this.base}${API_KEYS.CATEGORIES.LIST}`, toCategoryBody(name), this.ownError)
      .pipe(unwrap(), map(toCategory));
  }
}