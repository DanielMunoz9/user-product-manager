import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

/**
 * Validador de contraseña segura.
 *
 * Verifica que la contraseña cumpla con los requisitos de seguridad:
 * - Al menos 8 caracteres
 * - Al menos una letra mayúscula
 * - Al menos una letra minúscula
 * - Al menos un número
 * - Al menos un carácter especial (@$!%*#?&)
 */
export const passwordStrengthValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value: string = control.value ?? '';

  const rules = {
    minLength:   value.length >= 8,
    uppercase:   /[A-Z]/.test(value),
    lowercase:   /[a-z]/.test(value),
    number:      /[0-9]/.test(value),
    special:     /[^A-Za-z0-9\s]/.test(value),
  };

  const failed = Object.entries(rules)
    .filter(([, valid]) => !valid)
    .map(([key]) => key);

  return failed.length === 0 ? null : { passwordStrength: { failed } };
};

/**
 * Validador que verifica que las contraseñas coincidan.
 */
export const passwordMatchValidator: ValidatorFn = (
  group: AbstractControl,
): ValidationErrors | null => {
  const password        = group.get('password')?.value;
  const passwordConfirm = group.get('password_confirmation')?.value;

  return password === passwordConfirm ? null : { passwordMismatch: true };
};

/**
 * Componente de registro de usuario.
 *
 * Demuestra el uso de:
 * - Validadores personalizados (cross-field y pattern)
 * - Angular Signals para señales de estado reactivo
 * - ChangeDetectionStrategy.OnPush
 * - ngOnInit para lógica de inicialización
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent implements OnInit {
  private readonly fb          = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router      = inject(Router);

  readonly isLoading    = signal(false);
  readonly errorMessage = signal<string | null>(null);

  registerForm = this.fb.group(
    {
      name:                  ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email:                 ['', [Validators.required, Validators.email]],
      password:              ['', [Validators.required, passwordStrengthValidator]],
      password_confirmation: ['', Validators.required],
    },
    { validators: passwordMatchValidator },
  );

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.router.navigate(['/auth/login']);
    }
  }

  onSubmit(): void {
    if (this.registerForm.invalid || this.isLoading()) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const formValue = this.registerForm.getRawValue();

    this.authService
      .register({
        name:                  formValue.name!,
        email:                 formValue.email!,
        password:              formValue.password!,
        password_confirmation: formValue.password_confirmation!,
      })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          const destination = this.authService.isAdmin() ? '/admin/dashboard' : '/catalog';
          this.router.navigate([destination]);
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err?.error?.message ?? 'Error al crear la cuenta. Intente nuevamente.',
          );
        },
      });
  }

  get nameControl():     AbstractControl { return this.registerForm.get('name')!; }
  get emailControl():    AbstractControl { return this.registerForm.get('email')!; }
  get passwordControl(): AbstractControl { return this.registerForm.get('password')!; }
  get confirmControl():  AbstractControl { return this.registerForm.get('password_confirmation')!; }
}
