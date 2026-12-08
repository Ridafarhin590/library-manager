import { ChangeDetectionStrategy, Component, effect, inject, input, type OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { ISBN_PATTERN, MAX_COPIES } from '../../../core/services/form-rules';
import { valueOf } from '../../../core/services/load';
import { BookFormStore } from '../services/book-form.store';

@Component({
  selector: 'lms-book-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, LoadFailedComponent],
  providers: [BookFormStore],
  templateUrl: './book-form-page.component.html',
})
export class BookFormPageComponent implements OnInit {
  protected readonly store = inject(BookFormStore);
  private readonly router = inject(Router);

  /** From the route: /books/new has none, /books/5 has 5. */
  readonly id = input<string>();

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(200)]],
    author: ['', [Validators.required, Validators.maxLength(150)]],
    isbn: ['', [Validators.required, Validators.pattern(ISBN_PATTERN)]],
    totalCopies: [1, [Validators.required, Validators.min(1), Validators.max(MAX_COPIES)]],
  });

  /** The category ids ticked on the page. */
  protected readonly picked = signal<ReadonlySet<number>>(new Set());

  constructor() {
    // Side effect: copy the loaded book into the form and the check boxes.
    effect(() => {
      const book = valueOf(this.store.state());
      if (!book) return;
      this.form.setValue({ title: book.title, author: book.author, isbn: book.isbn, totalCopies: book.total });
      this.picked.set(new Set(book.categories.map((c) => c.id)));
    });
  }

  ngOnInit(): void {
    const id = this.id();
    this.store.open(id ? Number(id) : null);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.store.save(this.form.getRawValue(), (book) => void this.router.navigate(['/books', book.id]));
  }

  protected toggle(id: number, on: boolean): void {
    this.picked.update((set) => {
      const next = new Set(set);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  protected saveCategories(): void {
    this.store.setCategories([...this.picked()]);
  }
}