import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/auth/auth';
import { internalPath } from '../../core/auth/guards';

@Component({
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
})
export class Login {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });
  readonly visible = signal(false);
  readonly busy = signal(false);
  readonly error = signal('');
  async submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;
    this.busy.set(true);
    this.error.set('');
    try {
      const { email, password } = this.form.getRawValue();
      this.error.set(await this.auth.login(email.trim(), password));
      this.form.controls.password.reset();
      if (this.auth.status() === 'owner')
        await this.router.navigateByUrl(
          internalPath(this.route.snapshot.queryParamMap.get('next')),
          { replaceUrl: true },
        );
    } finally {
      this.busy.set(false);
    }
  }
  async resetSession() {
    if (!(await this.auth.logout()))
      this.error.set('Sign-out failed. Check your connection and retry.');
  }
}
