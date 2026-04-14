import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { LoginComponent } from './login.component';
import { AuthService } from '../../core/auth.service';
import { of, throwError } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render login form', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('input[name="username"]')).toBeTruthy();
    expect(compiled.querySelector('input[name="password"]')).toBeTruthy();
    expect(compiled.querySelector('button[type="submit"]')).toBeTruthy();
  });

  it('should call AuthService.login on submit', () => {
    const loginSpy = vi.spyOn(authService, 'login').mockReturnValue(
      of({ access_token: 'token', username: 'admin' })
    );
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.username = 'admin';
    component.password = 'admin123';
    component.onSubmit();

    expect(loginSpy).toHaveBeenCalledWith('admin', 'admin123');
    expect(navSpy).toHaveBeenCalledWith(['/admin']);
  });

  it('should display error on failed login', () => {
    vi.spyOn(authService, 'login').mockReturnValue(
      throwError(() => ({ error: { message: 'Credenciales inválidas' } }))
    );

    component.username = 'admin';
    component.password = 'wrong';
    component.onSubmit();

    expect(component.error).toBe('Credenciales inválidas');
    expect(component.loading).toBe(false);
  });
});
