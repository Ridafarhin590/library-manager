import { TestBed } from '@angular/core/testing';
import { failure, setUpMemoryTest, value } from '../../../../testing/memory-test-setup';
import { InMemoryCategoryService } from './in-memory-category.service';

describe('InMemoryCategoryService', () => {
  let service: InMemoryCategoryService;

  beforeEach(() => {
    setUpMemoryTest();
    service = TestBed.inject(InMemoryCategoryService);
  });

  it('creates a category with a trimmed name', async () => {
    expect((await value(service.create('  Poetry '))).name).toBe('Poetry');
  });

  it('the same name in any case gives DUPLICATE_CATEGORY', async () => {
    expect((await failure(service.create('fiction'))).code).toBe('DUPLICATE_CATEGORY');
  });
});