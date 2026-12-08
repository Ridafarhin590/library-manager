import { computed, inject, Injectable, signal } from '@angular/core';
import { type ApiError, errorWords, fieldMessages } from '../../../core/services/api-error';
import { loadState } from '../../../core/services/load';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Member, type MemberForm, MemberService } from './member.service';

/** Create (POST) or edit (PUT) one member. */
@Injectable()
export class MemberFormStore {
  private readonly members = inject(MemberService);
  private readonly saver = new SaveRunner();

  /** null: a new member. */
  private readonly id = signal<number | null>(null);
  private readonly tries = signal(0);
  readonly editing = computed(() => this.id() !== null);

  /** The member being edited. */
  readonly state = loadState(
    computed(() => {
      const id = this.id();
      return id === null ? null : { id, tries: this.tries() };
    }),
    ({ id }) => this.members.get(id),
  );

  readonly saving = this.saver.saving;
  readonly error = signal<string | null>(null);
  readonly fieldErrors = signal<Readonly<Record<string, string>>>({});

  open(id: number | null): void {
    this.id.set(id);
  }

  retry(): void {
    this.tries.update((n) => n + 1);
  }

  save(form: MemberForm, done: (member: Member) => void): void {
    this.error.set(null);
    this.fieldErrors.set({});
    const id = this.id();
    const call = id === null ? this.members.create(form) : this.members.update(id, form);
    this.saver.run(call, done, (e) => this.showError(e));
  }

  /** 400 field errors and DUPLICATE_EMAIL go under the field; anything else near the button. */
  private showError(e: ApiError): void {
    if (e.code === 'VALIDATION_FAILED' && e.fieldErrors.length > 0) this.fieldErrors.set(fieldMessages(e));
    else if (e.code === 'DUPLICATE_EMAIL') this.fieldErrors.set({ email: e.message });
    else this.error.set(errorWords(e));
  }
}