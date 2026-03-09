import { TestBed } from '@angular/core/testing';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { provideRouter } from '@angular/router';

import { AuthService } from './auth.service';

/**
 * Suite de pruebas unitarias para AuthService.
 *
 * Verifica el comportamiento de registro, login, logout y estado reactivo.
 */
describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const mockUser = {
    id: 1,
    name: 'Admin User',
    email: 'admin@test.com',
    role: 'admin' as const,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    service  = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verifica que no queden peticiones sin resolver
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start with no authenticated user', () => {
    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
    expect(service.userRole()).toBeNull();
    expect(service.isAdmin()).toBeFalse();
  });

  it('should set user after successful login', () => {
    service.login({ email: 'admin@test.com', password: 'Password@1' }).subscribe();

    const req = httpMock.expectOne((r) => r.url.includes('/auth/login'));
    req.flush({ message: 'OK', data: mockUser });

    expect(service.isAuthenticated()).toBeTrue();
    expect(service.currentUser()).toEqual(mockUser);
    expect(service.isAdmin()).toBeTrue();
    expect(service.userRole()).toBe('admin');
  });

  it('should identify non-admin users correctly', () => {
    const userRole = { ...mockUser, role: 'user' as const };
    service.setCurrentUser(userRole);

    expect(service.isAdmin()).toBeFalse();
    expect(service.userRole()).toBe('user');
  });

  it('should clear user after logout', () => {
    service.setCurrentUser(mockUser);
    expect(service.isAuthenticated()).toBeTrue();

    service.logout().subscribe();

    const req = httpMock.expectOne((r) => r.url.includes('/auth/logout'));
    req.flush({ message: 'OK', data: null });

    expect(service.isAuthenticated()).toBeFalse();
    expect(service.currentUser()).toBeNull();
  });

  it('should set user after successful register', () => {
    service
      .register({
        name: 'New User',
        email: 'new@test.com',
        password: 'Password@1',
        password_confirmation: 'Password@1',
      })
      .subscribe();

    const req = httpMock.expectOne((r) => r.url.includes('/auth/register'));
    req.flush({ message: 'Created', data: mockUser });

    expect(service.isAuthenticated()).toBeTrue();
  });

  it('should update currentUser via setCurrentUser', () => {
    service.setCurrentUser(mockUser);
    expect(service.currentUser()).toEqual(mockUser);

    service.setCurrentUser(null);
    expect(service.currentUser()).toBeNull();
  });
});
