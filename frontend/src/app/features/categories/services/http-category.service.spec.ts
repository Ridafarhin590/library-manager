import type { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import categoryCreated from '../../../../testing/fixtures/category-created.json';
import categoryPage from '../../../../testing/fixtures/category-page.json';
import duplicateCategory from '../../../../testing/fixtures/duplicate-category.json';
import { CONFLICT, CREATED, setUpHttpTest } from '../../../../testing/http-test-setup';
import type { ApiError } from '../../../core/services/api-error';
import type { Page } from '../../../core/services/paging';
import type { Category } from './category.service';
import { HttpCategoryService } from './http-category.service';

describe('HttpCategoryService', () => {
  let service: HttpCategoryService;
  let http: HttpTestingController;

  beforeEach(() => {
    http = setUpHttpTest();
    service = TestBed.inject(HttpCategoryService);
  });

  afterEach(() => http.verify());

  it('list: sends paging and maps the page', () => {
    let page: Page<Category> | undefined;
    service.list({ page: 0, size: 100, sort: { key: 'name', dir: 'asc' } }).subscribe((p) => (page = p));

    const req = http.expectOne((r) => r.url === '/api/v1/categories');
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('size')).toBe('100');
    expect(req.request.params.get('sort')).toBe('name,asc');
    req.flush(categoryPage);

    expect(page?.rows.map((c) => c.name)).toEqual(['Fiction', 'History']);
  });

  it('create: posts the trimmed name', () => {
    let category: Category | undefined;
    service.create('  Poetry ').subscribe((c) => (category = c));

    const req = http.expectOne('/api/v1/categories');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ name: 'Poetry' });
    req.flush(categoryCreated, CREATED);

    expect(category).toEqual({ id: 5, name: 'Poetry' });
  });

  it('create: a 409 becomes DUPLICATE_CATEGORY', () => {
    let error: ApiError | undefined;
    service.create('Poetry').subscribe({ error: (e: ApiError) => (error = e) });
    http.expectOne('/api/v1/categories').flush(duplicateCategory, CONFLICT);
    expect(error?.code).toBe('DUPLICATE_CATEGORY');
  });
});