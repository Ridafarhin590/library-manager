import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { type ApiError, errorWords } from '../services/api-error';

/** What a failed read shows: the words, and Try again; a 404 shows "Not found or deleted" and a way back. */
@Component({
  selector: 'lms-load-failed',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="failed">
      @if (notFound()) {
        <p class="error">Not found or deleted.</p>
        <div><a class="btn" [routerLink]="backLink()">← Back to the list</a></div>
      } @else {
        <p class="error">{{ words() }}</p>
        <div><button type="button" class="primary" (click)="retry.emit()">Try again</button></div>
      }
    </div>
  `,
})
export class LoadFailedComponent {
  readonly error = input.required<ApiError>();
  /** Where "Back to the list" goes on a 404. */
  readonly backLink = input<string>('/');
  readonly retry = output();

  protected readonly notFound = computed(() => this.error().status === 404);
  protected readonly words = computed(() => errorWords(this.error()));
}