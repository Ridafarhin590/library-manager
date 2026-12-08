import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { ReturnStore } from '../services/return.store';

@Component({
  selector: 'lms-return-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, LoadFailedComponent],
  providers: [ReturnStore],
  templateUrl: './return-page.component.html',
})
export class ReturnPageComponent {
  protected readonly store = inject(ReturnStore);
  protected readonly loanId = inject(NonNullableFormBuilder).control<number | null>(null, [
    Validators.required,
    Validators.min(1),
  ]);

  protected find(): void {
    const id = this.loanId.value;
    if (this.loanId.invalid || id === null) {
      this.loanId.markAsTouched();
      return;
    }
    this.store.find(id);
  }
}