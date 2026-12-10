import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SAMPLE_ACCOUNTS } from '../../core/auth/in-memory-auth-api';
import { SessionService } from '../../core/auth/session.service';
import { API_MODE } from '../../core/services/api-config';
import { errorWords } from '../../core/services/api-error';
import { SaveRunner } from '../../core/services/save-runner';

@Component({
  selector: 'lms-login-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],
  templateUrl: './login-page.component.html',
})
export class LoginPageComponent {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly runner = new SaveRunner();

  /** ?returnUrl=/books → back to that page after logging in. */
  readonly returnUrl = input<string>();

  protected readonly memoryMode = inject(API_MODE) === 'memory';
  protected readonly samples = SAMPLE_ACCOUNTS;
  protected readonly saving = this.runner.saving;
  protected readonly error = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', [Validators.required, Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.maxLength(100)]],
  });

  /** Memory mode: a click on a sample account fills the form. */
  protected useSample(account: { username: string; password: string }): void {
    this.form.setValue({ username: account.username, password: account.password });
    this.error.set(null);
  }

  protected login(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.error.set(null);
    this.runner.run(
      this.session.login(this.form.getRawValue()),
      () => void this.router.navigateByUrl(safeReturn(this.returnUrl())),
      (e) => this.error.set(errorWords(e)),
    );
  }
}

/** Only a page of this app ("/books"), never another site ("//evil.com" or "https://…"). */
function safeReturn(url: string | undefined): string {
  return url && url.startsWith('/') && !url.startsWith('//') && !url.startsWith('/login') ? url : '/members';
}