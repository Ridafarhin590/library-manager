import { ChangeDetectionStrategy, Component, inject, input, type OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PagerComponent } from '../../../core/components/pager.component';
import { IssueStore } from '../services/issue.store';

@Component({
  selector: 'lms-issue-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LoadFailedComponent, PagerComponent],
  providers: [IssueStore],
  templateUrl: './issue-page.component.html',
})
export class IssuePageComponent implements OnInit {
  protected readonly store = inject(IssueStore);
  /** ?member=7 from a member's page. */
  readonly member = input<string>();

  ngOnInit(): void {
    const id = Number(this.member());
    if (id > 0) this.store.pickMemberById(id);
  }
}