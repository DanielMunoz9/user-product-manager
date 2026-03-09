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
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

/**
 * Componente de inicio de sesión.
 *
 * Demuestra el uso de:
 * - Reactive Forms con validación personalizada
 * - Angular Signals para estado de carga y errores
 * - ChangeDetectionStrategy.OnPush para optimización
 * - ngOnInit para inicialización del formulario
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  private readonly fb          = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router      = inject(Router);

  /** Estado de carga durante la petición HTTP */
  readonly isLoading = signal(false);

  /** Mensaje de error del servidor */
  readonly errorMessage = signal<string | null>(null);

  /** Formulario reactivo de inicio de sesión */
  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    remember: [false],
  });

  ngOnInit(): void {
    // Si ya está autenticado, redirigir al destino apropiado
    if (this.authService.isAuthenticated()) {
      this.redirectAfterLogin();
    }
  }

  /**
   * Procesa el envío del formulario de login.
   */
  onSubmit(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    const { email, password, remember } = this.loginForm.getRawValue();

    this.authService
      .login({ email: email!, password: password!, remember: remember! })
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.redirectAfterLogin();
        },
        error: (err) => {
          this.isLoading.set(false);
          this.errorMessage.set(
            err?.error?.message ?? 'Error al iniciar sesión. Intente nuevamente.',
          );
        },
      });
  }

  /**
   * Redirige al usuario según su rol tras autenticarse.
   */
  private redirectAfterLogin(): void {
    const destination = this.authService.isAdmin() ? '/admin/dashboard' : '/catalog';
    this.router.navigate([destination]);
  }

  // Accesores de los controles para el template
  get emailControl(): AbstractControl {
    return this.loginForm.get('email')!;
  }

  get passwordControl(): AbstractControl {
    return this.loginForm.get('password')!;
  }
}
