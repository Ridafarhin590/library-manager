import { computed, inject, Injectable, signal } from '@angular/core';
import { errorWords } from '../../../core/services/api-error';
import { loadState } from '../../../core/services/load';
import { DEFAULT_PAGE_SIZE } from '../../../core/services/paging';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Loan, LoanService, type LoanStatus } from '../../loans/services/loan.service';
import { type Member, MemberService, type MemberStatus } from './member.service';

/** One member: details, active/inactive (PATCH), and loans held now or the full history, with return. */
@Injectable()
export class MemberDetailStore {
  private readonly members = inject(MemberService);
  private readonly loans = inject(LoanService);
  private readonly saver = new SaveRunner();

  private readonly id = signal<number | null>(null);
  private readonly tries = signal(0);
  /** null: full history. */
  readonly loanStatus = signal<LoanStatus | null>('issued');
  readonly loanPage = signal(0);

  readonly member = loadState(
    computed(() => {
      const id = this.id();
      return id === null ? null : { id, tries: this.tries() };
    }),
    ({ id }) => this.members.get(id),
  );

  readonly loanList = loadState(
    computed(() => {
      const id = this.id();
      if (id === null) return null;
      return {
        id,
        tries: this.tries(),
        query: {
          page: this.loanPage(),
          size: DEFAULT_PAGE_SIZE,
          sort: { key: 'issueDate' as const, dir: 'desc' as const },
          status: this.loanStatus(),
        },
      };
    }),
    ({ id, query }) => this.loans.forMember(id, query),
  );

  readonly saving = this.saver.saving;
  readonly error = signal<string | null>(null);
  /** The loan just returned, to show its fine. */
  readonly returned = signal<Loan | null>(null);

  open(id: number): void {
    this.id.set(id);
  }

  reload(): void {
    this.tries.update((n) => n + 1);
  }

  showLoans(status: LoanStatus | null): void {
    this.loanStatus.set(status);
    this.loanPage.set(0);
  }

  setStatus(member: Member, status: MemberStatus): void {
    this.error.set(null);
    this.saver.run(
      this.members.patch(member.id, { status }),
      () => this.reload(),
      (e) => this.error.set(errorWords(e)),
    );
  }

  returnBook(loan: Loan): void {
    this.error.set(null);
    this.returned.set(null);
    this.saver.run(
      this.loans.returnBook(loan.id),
      (done) => {
        this.returned.set(done);
        this.reload();
      },
      (e) => this.error.set(errorWords(e)),
    );
  }
}