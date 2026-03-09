import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { signal } from '@angular/core';

import { LoginComponent } from './login.component';
import { AuthService } from '@core/services/auth.service';

/**
 * Suite de pruebas del componente de Login.
 *
 * Verifica renderizado, validaciones del formulario y flujos de éxito/error.
 */
describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  const mockUser = {
    id: 1,
    name: 'Admin',
    email: 'admin@test.com',
    role: 'admin' as const,
    created_at: '',
    updated_at: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture     = TestBed.createComponent(LoginComponent);
    component   = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    httpMock    = TestBed.inject(HttpTestingController);
    router      = TestBed.inject(Router);

    fixture.detectChanges();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the login form', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('form')).toBeTruthy();
    expect(compiled.querySelector('#email')).toBeTruthy();
    expect(compiled.querySelector('#password')).toBeTruthy();
  });

  it('should start with an invalid form', () => {
    expect(component.loginForm.invalid).toBeTrue();
  });

  it('should mark fields as touched on submit with empty form', () => {
    component.onSubmit();
    expect(component.emailControl.touched).toBeTrue();
    expect(component.passwordControl.touched).toBeTrue();
  });

  it('should show required error when email is empty and touched', () => {
    component.emailControl.markAsTouched();
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    const errorEl = compiled.querySelector('p.text-red-500');
    expect(errorEl?.textContent).toContain('obligatorio');
  });

  it('should disable submit button while loading', () => {
    component.isLoading.set(true);
    fixture.detectChanges();
    const btn = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    expect(btn.disabled).toBeTrue();
  });

  it('should call authService.login with form values on valid submit', () => {
    const loginSpy = spyOn(authService, 'login').and.callThrough();

    component.loginForm.setValue({
      email: 'admin@test.com',
      password: 'Password@1',
      remember: false,
    });

    component.onSubmit();

    const req = httpMock.expectOne((r) => r.url.includes('/auth/login'));
    req.flush({ message: 'OK', data: mockUser });

    expect(loginSpy).toHaveBeenCalledWith({
      email: 'admin@test.com',
      password: 'Password@1',
      remember: false,
    });
  });

  it('should display error message on failed login', () => {
    component.loginForm.setValue({
      email: 'bad@test.com',
      password: 'WrongPass@1',
      remember: false,
    });

    component.onSubmit();

    const req = httpMock.expectOne((r) => r.url.includes('/auth/login'));
    req.flush(
      { message: 'Credenciales incorrectas.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    fixture.detectChanges();

    expect(component.errorMessage()).toBe('Credenciales incorrectas.');
  });
});
