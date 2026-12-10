import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionService } from '../../../core/auth/session.service';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PagerComponent } from '../../../core/components/pager.component';
import type { Book } from '../services/book.service';
import { BookListStore } from '../services/book-list.store';

@Component({
  selector: 'lms-book-list-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, LoadFailedComponent, PagerComponent],
  providers: [BookListStore],
  templateUrl: './book-list-page.component.html',
})
export class BookListPageComponent {
  /** Only ADMIN may add, edit or delete; LIBRARIAN reads, issues and returns. */
  protected readonly session = inject(SessionService);
  protected readonly store = inject(BookListStore);

  protected remove(book: Book): void {
    if (confirm(`Delete "${book.title}"?`)) this.store.remove(book);
  }
}