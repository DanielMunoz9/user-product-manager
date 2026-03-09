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
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { UserService } from '@core/services/user.service';

/**
 * Componente de perfil del administrador.
 *
 * Permite al administrador ver y editar sus datos personales.
 * El formulario se precarga con los datos actuales (edición dinámica).
 * La contraseña es opcional: solo se envía si se completa.
 *
 * Demuestra:
 * - ngOnInit con precarga de datos
 * - Formulario reactivo con validación de contraseña
 * - ChangeDetectionStrategy.OnPush
 * - Angular Signals para estado de UI
 */
@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileComponent implements OnInit {
  private readonly fb          = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);

  readonly isLoading  = signal(false);
  readonly successMsg = signal<string | null>(null);
  readonly errorMsg   = signal<string | null>(null);

  /** Validador de contraseña segura */
  private readonly passwordValidator: ValidatorFn = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const value = control.value as string;
    if (!value) return null; // opcional — solo valida si se ingresa algo
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&]).{8,}$/;
    return regex.test(value) ? null : { passwordStrength: true };
  };

  profileForm = this.fb.group({
    name:                 ['', [Validators.required, Validators.minLength(2)]],
    email:                ['', [Validators.required, Validators.email]],
    password:             ['', [this.passwordValidator]],
    password_confirmation:[''],
  });

  get nameCtrl()     { return this.profileForm.controls['name']; }
  get emailCtrl()    { return this.profileForm.controls['email']; }
  get passwordCtrl() { return this.profileForm.controls['password']; }

  /**
   * Precarga el formulario con los datos del usuario actual.
   */
  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.profileForm.patchValue({ name: user.name, email: user.email });
    }
  }

  /**
   * Envía los cambios del perfil al backend.
   */
  onSubmit(): void {
    if (this.profileForm.invalid || this.isLoading()) return;

    const user = this.authService.currentUser();
    if (!user) return;

    const { name, email, password } = this.profileForm.value;
    const payload: Record<string, string> = { name: name!, email: email! };
    if (password) payload['password'] = password;

    this.isLoading.set(true);
    this.successMsg.set(null);
    this.errorMsg.set(null);

    this.userService.update(user.id, payload).subscribe({
      next: (res) => {
        this.authService.setCurrentUser(res.data);
        this.successMsg.set('Perfil actualizado correctamente.');
        this.profileForm.patchValue({ password: '', password_confirmation: '' });
        this.isLoading.set(false);
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message ?? 'Error al actualizar el perfil.');
        this.isLoading.set(false);
      },
    });
  }
}
