import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';

import { AuthService } from '@core/services/auth.service';
import { authGuard } from './auth.guard';
import { roleGuard } from './role.guard';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

/**
 * Suite de pruebas para AuthGuard y RoleGuard.
 */
describe('Guards', () => {
  let authService: AuthService;
  let router: Router;

  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = { url: '/admin/dashboard' } as RouterStateSnapshot;

  const mockAdminUser = {
    id: 1,
    name: 'Admin',
    email: 'admin@test.com',
    role: 'admin' as const,
    created_at: '',
    updated_at: '',
  };

  const mockRegularUser = {
    id: 2,
    name: 'User',
    email: 'user@test.com',
    role: 'user' as const,
    created_at: '',
    updated_at: '',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    authService = TestBed.inject(AuthService);
    router      = TestBed.inject(Router);
  });

  // ---- AuthGuard ----

  describe('authGuard', () => {
    it('should return true when user is authenticated', () => {
      authService.setCurrentUser(mockAdminUser);

      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).toBeTrue();
    });

    it('should redirect to /auth/login when user is not authenticated', () => {
      const result = TestBed.runInInjectionContext(() =>
        authGuard(mockRoute, mockState),
      );

      expect(result).not.toBeTrue();
      // El resultado es una UrlTree que apunta al login
      const urlTree = result as ReturnType<Router['createUrlTree']>;
      expect(urlTree.toString()).toBe('/auth/login');
    });
  });

  // ---- RoleGuard ----

  describe('roleGuard', () => {
    it('should return true when user has the required role', () => {
      authService.setCurrentUser(mockAdminUser);

      const guardFn = TestBed.runInInjectionContext(() =>
        roleGuard('admin')(mockRoute, mockState),
      );

      expect(guardFn).toBeTrue();
    });

    it('should redirect to /catalog when user has a different role', () => {
      authService.setCurrentUser(mockRegularUser);

      const result = TestBed.runInInjectionContext(() =>
        roleGuard('admin')(mockRoute, mockState),
      );

      expect(result).not.toBeTrue();
      const urlTree = result as ReturnType<Router['createUrlTree']>;
      expect(urlTree.toString()).toBe('/catalog');
    });

    it('should redirect to /auth/login when no user is set', () => {
      authService.setCurrentUser(null);

      const result = TestBed.runInInjectionContext(() =>
        roleGuard('admin')(mockRoute, mockState),
      );

      const urlTree = result as ReturnType<Router['createUrlTree']>;
      expect(urlTree.toString()).toBe('/auth/login');
    });
  });
});
