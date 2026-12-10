import { ChangeDetectionStrategy, Component, inject, input, type OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../core/auth/session.service';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PagerComponent } from '../../../core/components/pager.component';
import { MemberDetailStore } from '../services/member-detail.store';

@Component({
  selector: 'lms-member-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LoadFailedComponent, PagerComponent],
  providers: [MemberDetailStore],
  templateUrl: './member-detail-page.component.html',
})
export class MemberDetailPageComponent implements OnInit {
  /** Only ADMIN may add, edit or delete; LIBRARIAN reads, issues and returns. */
  protected readonly session = inject(SessionService);
  protected readonly store = inject(MemberDetailStore);
  readonly id = input.required<string>();

  ngOnInit(): void {
    this.store.open(Number(this.id()));
  }
}