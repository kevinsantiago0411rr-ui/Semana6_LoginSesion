import { Component, inject, signal } from '@angular/core';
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
        <h1 id="login-title">Iniciar Sesión</h1>
        <p class="subtitle">Semana 6 — Validación de sesión con .NET y localStorage</p>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <div class="field">
            <label for="usuario">Nombre de usuario</label>
            <input
              id="usuario"
              type="text"
              formControlName="usuario"
              autocomplete="username"
              placeholder="Ej. admin"
            />
            @if (form.controls.usuario.touched && form.controls.usuario.invalid) {
              <small class="error-text" role="alert">
                El nombre de usuario es obligatorio.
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
            />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <small class="error-text" role="alert">
                La contraseña es obligatoria (mínimo 6 caracteres).
              </small>
            }
          </div>

          @if (errorMensaje()) {
            <div class="alert-error" role="alert" aria-live="polite">
              {{ errorMensaje() }}
            </div>
          }

          <button
            type="submit"
            class="btn-primary"
            [disabled]="form.invalid || enviando()"
          >
            {{ enviando() ? 'Validando sesión...' : 'Ingresar' }}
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
      background: #0f172a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .login-card {
      width: 100%;
      max-width: 400px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2rem;
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35);
    }
    h1 {
      margin: 0 0 0.25rem;
      font-size: 1.5rem;
    }
    .subtitle {
      margin: 0 0 1.5rem;
      color: #94a3b8;
      font-size: 0.9rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.4rem;
      margin-bottom: 1rem;
    }
    label {
      font-size: 0.9rem;
      font-weight: 600;
    }
    input {
      padding: 0.65rem 0.75rem;
      border-radius: 8px;
      border: 1px solid #475569;
      background: #0f172a;
      color: #f8fafc;
      font-size: 1rem;
    }
    input:focus {
      outline: 2px solid #38bdf8;
      outline-offset: 1px;
    }
    .error-text {
      color: #fca5a5;
      font-size: 0.82rem;
    }
    .alert-error {
      background: rgba(239, 68, 68, 0.15);
      border: 1px solid #ef4444;
      color: #fecaca;
      padding: 0.7rem;
      border-radius: 8px;
      margin-bottom: 1rem;
      font-size: 0.88rem;
    }
    .btn-primary {
      width: 100%;
      padding: 0.75rem;
      border: none;
      border-radius: 8px;
      background: #0284c7;
      color: #ffffff;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-primary:hover:not(:disabled) {
      background: #0369a1;
    }
    .btn-primary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class LoginPage {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly enviando = signal<boolean>(false);
  readonly errorMensaje = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.minLength(2)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(): void {
    this.errorMensaje.set(null);
    if (this.form.invalid || this.enviando()) {
      this.form.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    const { usuario, password } = this.form.getRawValue();

    this.authService.login(usuario, password).subscribe({
      next: () => {
        this.enviando.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err: { message?: string }) => {
        this.enviando.set(false);
        this.errorMensaje.set(err?.message ?? 'No se pudo iniciar sesión.');
      }
    });
  }
}
