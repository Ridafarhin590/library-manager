import { computed, inject, Injectable, signal } from '@angular/core';
import { errorWords } from '../../../core/services/api-error';
import { loadState } from '../../../core/services/load';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Loan, LoanService } from './loan.service';

/** The Return page: find a loan by its id, see it, return the book and see the fine. */
@Injectable()
export class ReturnStore {
  private readonly loans = inject(LoanService);
  private readonly saver = new SaveRunner();

  private readonly id = signal<number | null>(null);
  private readonly tries = signal(0);

  readonly loan = loadState(
    computed(() => {
      const id = this.id();
      return id === null ? null : { id, tries: this.tries() };
    }),
    ({ id }) => this.loans.get(id),
  );

  readonly searched = computed(() => this.id() !== null);
  readonly saving = this.saver.saving;
  readonly error = signal<string | null>(null);
  readonly returned = signal<Loan | null>(null);

  find(id: number): void {
    this.error.set(null);
    this.returned.set(null);
    this.id.set(id);
    this.tries.update((n) => n + 1);
  }

  retry(): void {
    this.tries.update((n) => n + 1);
  }

  returnBook(loan: Loan): void {
    this.error.set(null);
    this.saver.run(
      this.loans.returnBook(loan.id),
      (done) => {
        this.returned.set(done);
        this.retry();
      },
      // LOAN_ALREADY_RETURNED, 404
      (e) => this.error.set(errorWords(e)),
    );
  }
}