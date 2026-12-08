import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { Page } from '../services/paging';

@Component({
  selector: 'lms-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let p = page();
    <div class="pager">
      <span>Page {{ p.pages === 0 ? 0 : p.page + 1 }} of {{ p.pages }} · {{ p.total }} in all</span>
      <span class="actions">
        <button type="button" class="small" [disabled]="p.page === 0" (click)="goTo.emit(p.page - 1)">← Previous</button>
        <button type="button" class="small" [disabled]="p.last" (click)="goTo.emit(p.page + 1)">Next →</button>
      </span>
    </div>
  `,
})
export class PagerComponent {
  readonly page = input.required<Page<unknown>>();
  readonly goTo = output<number>();
}