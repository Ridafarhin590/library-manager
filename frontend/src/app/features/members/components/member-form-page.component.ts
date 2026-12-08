import { ChangeDetectionStrategy, Component, effect, inject, input, type OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LoadFailedComponent } from '../../../core/components/load-failed.component';
import { PHONE_PATTERN } from '../../../core/services/form-rules';
import { valueOf } from '../../../core/services/load';
import type { MemberStatus } from '../services/member.service';
import { MemberFormStore } from '../services/member-form.store';

@Component({
  selector: 'lms-member-form-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, LoadFailedComponent],
  providers: [MemberFormStore],
  templateUrl: './member-form-page.component.html',
})
export class MemberFormPageComponent implements OnInit {
  protected readonly store = inject(MemberFormStore);
  private readonly router = inject(Router);

  /** From the route: /members/new has none, /members/7/edit has 7. */
  readonly id = input<string>();

  /** The same rules as the backend, so most mistakes never reach the server. */
  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
    status: ['active' as MemberStatus],
  });

  constructor() {
    // Side effect: copy the loaded member into the form once it arrives.
    effect(() => {
      const member = valueOf(this.store.state());
      if (member) this.form.setValue({ name: member.name, email: member.email, phone: member.phone, status: member.status });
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
    const value = this.form.getRawValue();
    const form = this.store.editing() ? value : { name: value.name, email: value.email, phone: value.phone };
    this.store.save(form, (member) => void this.router.navigate(['/members', member.id]));
  }
}