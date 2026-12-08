import { computed, inject, Injectable, signal } from '@angular/core';
import { errorWords, fieldMessages } from '../../../core/services/api-error';
import { ListControls } from '../../../core/services/list-controls';
import { loadState } from '../../../core/services/load';
import { DEFAULT_PAGE_SIZE } from '../../../core/services/paging';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Category, CategoryService, type CategorySortKey } from './category.service';

@Injectable()
export class CategoryStore {
  private readonly categories = inject(CategoryService);
  private readonly saver = new SaveRunner();
  readonly list = new ListControls<CategorySortKey>({ key: 'name', dir: 'asc' });

  readonly state = loadState(
    computed(() => ({
      page: this.list.page(),
      size: DEFAULT_PAGE_SIZE,
      sort: this.list.sort(),
      tries: this.list.tries(),
    })),
    ({ tries: _tries, ...q }) => this.categories.list(q),
  );

  readonly saving = this.saver.saving;
  /** DUPLICATE_CATEGORY or a field error, shown under the name box. */
  readonly error = signal<string | null>(null);

  create(name: string, done: (category: Category) => void): void {
    this.error.set(null);
    this.saver.run(
      this.categories.create(name),
      (category) => {
        done(category);
        this.list.retry();
      },
      (e) => this.error.set(e.code === 'VALIDATION_FAILED' ? (fieldMessages(e)['name'] ?? e.message) : errorWords(e)),
    );
  }
}