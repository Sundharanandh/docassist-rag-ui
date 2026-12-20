import {
  Component,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { Router } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import {
  AuthService
} from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {

  private readonly fb = inject(FormBuilder);

  private readonly authService = inject(AuthService);

  private readonly router = inject(Router);

  loading = signal(false);

  errorMessage = signal('');

  showPassword = signal(false);

  loginForm = this.fb.nonNullable.group({

    username: ['', Validators.required],

    password: ['', Validators.required]

  });

  togglePassword(): void {

    this.showPassword.update(value => !value);
  }

  login(): void {

    if (this.loading()) {
      return;
    }

    if (this.loginForm.invalid) {

      this.loginForm.markAllAsTouched();

      return;
    }

    this.loading.set(true);

    this.errorMessage.set('');

    const request = this.loginForm.getRawValue();

    this.authService.login(request)
      .pipe(

        finalize(() => {
          this.loading.set(false);
        })

      )
      .subscribe({

        next: () => {

          this.router.navigate(['/dashboard']);
        },

        error: (error: HttpErrorResponse) => {

          if (error.status === 401) {

            this.errorMessage.set(
              'Invalid username or password.'
            );

          } else if (error.status === 0) {

            this.errorMessage.set(
              'Unable to connect to the server.'
            );

          } else {

            this.errorMessage.set(
              'Login failed. Please try again.'
            );
          }
        }
      });
  }
}