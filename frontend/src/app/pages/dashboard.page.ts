import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-dashboard-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <main class="dash-wrapper">
      <section class="dash-card" aria-labelledby="dash-title">
        <h1 id="dash-title">Panel Protegido</h1>
        <p class="lead">
          Usuario en localStorage: <strong>{{ usuarioStorage() || 'No definido' }}</strong>
        </p>
        <p class="status-box" role="status" aria-live="polite">
          Estado backend: {{ estadoBackend() }}
        </p>

        <div class="actions">
          <button type="button" class="btn-secondary" (click)="revalidarSesion()">
            Validar sesión en backend
          </button>
          <button
            type="button"
            class="btn-danger"
            [disabled]="cerrando()"
            (click)="cerrarSesion()"
          >
            {{ cerrando() ? 'Cerrando...' : 'Cerrar sesión' }}
          </button>
        </div>
      </section>
    </main>
  `,
  styles: [`
    .dash-wrapper {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      background: #0f172a;
      color: #f8fafc;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .dash-card {
      width: 100%;
      max-width: 460px;
      background: #1e293b;
      border: 1px solid #334155;
      border-radius: 12px;
      padding: 2rem;
    }
    h1 {
      margin: 0 0 0.75rem;
    }
    .lead {
      margin: 0 0 0.75rem;
      font-size: 1rem;
    }
    .status-box {
      background: #0f172a;
      border: 1px solid #334155;
      padding: 0.75rem;
      border-radius: 8px;
      margin: 0 0 1.5rem;
      color: #86efac;
      font-size: 0.92rem;
    }
    .actions {
      display: flex;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    button {
      padding: 0.65rem 1rem;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
    }
    .btn-secondary {
      background: #0284c7;
      color: #ffffff;
    }
    .btn-danger {
      background: #dc2626;
      color: #ffffff;
    }
    button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `]
})
export class DashboardPage implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly usuarioStorage = signal<string | null>(this.authService.getStoredUsername());
  readonly estadoBackend = signal<string>('Verificando...');
  readonly cerrando = signal<boolean>(false);

  ngOnInit(): void {
    this.revalidarSesion();
  }

  revalidarSesion(): void {
    this.usuarioStorage.set(this.authService.getStoredUsername());
    this.authService.validateSessionFromBackend().subscribe((valida) => {
      this.usuarioStorage.set(this.authService.getStoredUsername());
      if (valida) {
        this.estadoBackend.set('Sesión válida en backend (.NET)');
      } else {
        this.estadoBackend.set('Sesión inválida o expirada');
        this.router.navigate(['/login']);
      }
    });
  }

  cerrarSesion(): void {
    this.cerrando.set(true);
    this.authService.logout().subscribe({
      next: () => {
        this.cerrando.set(false);
        this.router.navigate(['/login']);
      },
      error: () => {
        this.cerrando.set(false);
        this.router.navigate(['/login']);
      }
    });
  }
}
