import { computed, inject, Injectable, signal } from '@angular/core';
import { errorWords } from '../../../core/services/api-error';
import { ListControls } from '../../../core/services/list-controls';
import { loadState } from '../../../core/services/load';
import { DEFAULT_PAGE_SIZE } from '../../../core/services/paging';
import { SaveRunner } from '../../../core/services/save-runner';
import { type Member, MemberService, type MemberSortKey } from './member.service';

@Injectable()
export class MemberListStore {
  private readonly members = inject(MemberService);
  readonly list = new ListControls<MemberSortKey>({ key: 'name', dir: 'asc' });
  private readonly deleting = new SaveRunner();

  private readonly query = computed(() => ({
    q: this.list.q(),
    page: this.list.page(),
    size: DEFAULT_PAGE_SIZE,
    sort: this.list.sort(),
    tries: this.list.tries(),
  }));

  readonly state = loadState(this.query, ({ tries: _tries, ...q }) => this.members.list(q));
  readonly busy = this.deleting.saving;
  /** MEMBER_HAS_ACTIVE_LOANS and other delete errors. */
  readonly error = signal<string | null>(null);

  remove(member: Member): void {
    this.error.set(null);
    this.deleting.run(
      this.members.remove(member.id),
      () => this.list.retry(),
      (e) => this.error.set(errorWords(e)),
    );
  }
}