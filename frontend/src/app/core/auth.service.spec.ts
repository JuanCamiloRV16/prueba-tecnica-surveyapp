import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        AuthService,
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('hasToken should return false initially', () => {
    expect(service.hasToken()).toBe(false);
  });

  it('hasToken should return true when token is stored', () => {
    localStorage.setItem('survey_admin_token', 'test-token');
    expect(service.hasToken()).toBe(true);
  });

  it('getToken should return stored token', () => {
    localStorage.setItem('survey_admin_token', 'my-token');
    expect(service.getToken()).toBe('my-token');
  });

  it('login should store token and update loggedIn$', () => {
    let loggedIn = false;
    service.isLoggedIn$.subscribe((v) => (loggedIn = v));

    service.login('admin', 'admin123').subscribe();

    const req = httpMock.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'admin', password: 'admin123' });

    req.flush({ access_token: 'jwt-token', username: 'admin' });

    expect(localStorage.getItem('survey_admin_token')).toBe('jwt-token');
    expect(loggedIn).toBe(true);
  });

  it('logout should clear token and navigate to login', () => {
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    localStorage.setItem('survey_admin_token', 'test-token');

    service.logout();

    expect(localStorage.getItem('survey_admin_token')).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/admin/login']);
  });
});
