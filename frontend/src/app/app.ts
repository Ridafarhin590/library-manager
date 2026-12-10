import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionService } from './core/auth/session.service';
import { API_MODE } from './core/services/api-config';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'lms-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  host: { '[class.guest]': '!session.session()' },
})
export class App {
  protected readonly toast = inject(ToastService);
  /** Shown in the sidebar, so it is always clear whether the data is real. */
  protected readonly mode = inject(API_MODE);
  /** No session → no sidebar (login page only). */
  protected readonly session = inject(SessionService);
}