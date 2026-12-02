import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <main class="login-wrapper">
      <section class="login-card" aria-labelledby="login-title">
        <div class="title-row">
          <h1 id="login-title">Iniciar Sesión</h1>
          <span class="uniandes-badge">UNIANDES</span>
        </div>
        <p class="subtitle">Semana 6 — Validación de sesión con .NET y localStorage</p>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" novalidate>
          <div class="field">
            <label for="usuario">Nombre de usuario</label>
            <input
              id="usuario"
              type="text"
              formControlName="usuario"
              autocomplete="username"
              placeholder="Ej. admin"
              [attr.aria-invalid]="usuarioControl.invalid && usuarioControl.touched"
              aria-describedby="usuario-error"
            />
            @if (usuarioControl.invalid && usuarioControl.touched) {
              <small id="usuario-error" class="error-text" role="alert">
                El nombre de usuario es obligatorio (mínimo 3 caracteres).
              </small>
            }
          </div>

          <div class="field">
            <label for="password">Contraseña</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              autocomplete="current-password"
              placeholder="Ingresa tu contraseña"
              [attr.aria-invalid]="passwordControl.invalid && passwordControl.touched"
              aria-describedby="password-error"
            />
            @if (passwordControl.invalid && passwordControl.touched) {
              <small id="password-error" class="error-text" role="alert">
                La contraseña es obligatoria (mínimo 6 caracteres).
              </small>
            }
          </div>

          @if (errorMensaje()) {
            <div class="alert-error" role="alert" aria-live="assertive">
              {{ errorMensaje() }}
            </div>
          }

          <button
            type="submit"
            [disabled]="loginForm.invalid || cargando()"
            [attr.aria-busy]="cargando()"
          >
            {{ cargando() ? 'Validando sesión...' : 'Ingresar' }}
          </button>
        </form>
      </section>
    </main>
  `,
  styles: [`
    .login-wrapper {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      background: linear-gradient(135deg, #0d47a1 0%, #0288d1 50%, #38bdf8 100%);
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .login-card {
      width: 100%;
      max-width: 420px;
      background: rgba(15, 23, 42, 0.92);
      border: 1px solid rgba(125, 211, 252, 0.35);
      border-radius: 14px;
      padding: 2rem;
      box-shadow: 0 20px 45px rgba(3, 37, 76, 0.45);
    }
    .title-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      margin-bottom: 0.35rem;
    }
    h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    .uniandes-badge {
      background: linear-gradient(135deg, #0284c7, #38bdf8);
      color: #082f49;
      font-weight: 800;
      font-size: 0.8rem;
      letter-spacing: 0.06em;
      padding: 0.3rem 0.65rem;
      border-radius: 999px;
      white-space: nowrap;
    }
    .subtitle {
      margin: 0 0 1.5rem;
      color: #cbd5e1;
      font-size: 0.9rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1.1rem;
    }
    label {
      font-weight: 600;
      font-size: 0.92rem;
    }
    input {
      padding: 0.65rem 0.8rem;
      border-radius: 8px;
      border: 1px solid #38bdf8;
      background: #0f172a;
      color: #f8fafc;
      font-size: 1rem;
    }
    input:focus {
      outline: 2px solid #7dd3fc;
      border-color: #7dd3fc;
    }
    .error-text {
      color: #fca5a5;
      font-size: 0.82rem;
    }
    .alert-error {
      background: #450a0a;
      border: 1px solid #ef4444;
      color: #fecaca;
      padding: 0.75rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.9rem;
    }
    button {
      width: 100%;
      padding: 0.75rem;
      border: none;
      border-radius: 8px;
      background: linear-gradient(135deg, #0284c7, #0ea5e9);
      color: #ffffff;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class LoginPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly cargando = signal(false);
  readonly errorMensaje = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  get usuarioControl() {
    return this.loginForm.controls.usuario;
  }

  get passwordControl() {
    return this.loginForm.controls.password;
  }

  ngOnInit(): void {
    this.authService.ensureCsrfToken().subscribe({
      error: () => {
        // Se reintentará al enviar el formulario si el backend aún no responde
      }
    });
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.cargando.set(true);
    this.errorMensaje.set(null);

    const { usuario, password } = this.loginForm.getRawValue();

    this.authService.login(usuario, password).subscribe({
      next: () => {
        this.cargando.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.cargando.set(false);
        this.errorMensaje.set(err.message || 'No se pudo iniciar sesión.');
      }
    });
  }
}
