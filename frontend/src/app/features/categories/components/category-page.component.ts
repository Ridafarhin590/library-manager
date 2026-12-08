import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PagerComponent } from '../../../core/components/pager.component';
import { CategoryStore } from '../services/category.store';

@Component({
  selector: 'lms-category-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, LoadFailedComponent, PagerComponent],
  providers: [CategoryStore],
  templateUrl: './category-page.component.html',
})
export class CategoryPageComponent {
  protected readonly store = inject(CategoryStore);
  protected readonly name = inject(NonNullableFormBuilder).control('', [Validators.required, Validators.maxLength(50)]);

  protected add(): void {
    if (this.name.invalid) {
      this.name.markAsTouched();
      return;
    }
    this.store.create(this.name.value, () => this.name.reset());
  }
}