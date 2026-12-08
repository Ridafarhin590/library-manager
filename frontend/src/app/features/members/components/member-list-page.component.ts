import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PagerComponent } from '../../../core/components/pager.component';
import type { Member } from '../services/member.service';
import { MemberListStore } from '../services/member-list.store';

@Component({
  selector: 'lms-member-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LoadFailedComponent, PagerComponent],
  providers: [MemberListStore],
  templateUrl: './member-list-page.component.html',
})
export class MemberListPageComponent {
  protected readonly store = inject(MemberListStore);

  protected remove(member: Member): void {
    if (confirm(`Delete ${member.name}?`)) this.store.remove(member);
  }
}