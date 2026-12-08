import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { API_MODE } from './core/services/api-config';
import { ToastService } from './core/services/toast.service';

@Component({
  selector: 'lms-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly toast = inject(ToastService);
  /** Shown in the sidebar, so it is always clear whether the data is real. */
  protected readonly mode = inject(API_MODE);
}