import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, of, switchMap, tap, throwError } from 'rxjs';

export interface SessionResponse {
  authenticated: boolean;
  usuario?: string;
  expiresAtUtc?: string;
  message?: string;
}

const API_BASE_URL = 'http://localhost:5286/api/auth';
const STORAGE_USER_KEY = 'usuario';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  readonly usuarioActual = signal<string | null>(this.readStoredUsername());
  readonly cargandoSesion = signal<boolean>(false);

  getStoredUsername(): string | null {
    return this.readStoredUsername();
  }

  private readStoredUsername(): string | null {
    try {
      const value = localStorage.getItem(STORAGE_USER_KEY);
      return value && value.trim().length > 0 ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private writeStoredUsername(username: string): void {
    try {
      localStorage.setItem(STORAGE_USER_KEY, username);
    } catch {
      // Ignorar si localStorage no está disponible
    }
    this.usuarioActual.set(username);
  }

  clearStoredUsername(): void {
    try {
      localStorage.removeItem(STORAGE_USER_KEY);
    } catch {
      // Ignorar si localStorage no está disponible
    }
    this.usuarioActual.set(null);
  }

  ensureCsrfToken(): Observable<unknown> {
    return this.http.get(`${API_BASE_URL}/csrf`, { withCredentials: true });
  }

  login(usuario: string, password: string): Observable<SessionResponse> {
    const payload = {
      usuario: usuario.trim(),
      password
    };

    return this.ensureCsrfToken().pipe(
      switchMap(() =>
        this.http.post<SessionResponse>(`${API_BASE_URL}/login`, payload, {
          withCredentials: true
        })
      ),
      tap((res) => {
        if (res.authenticated && res.usuario) {
          this.writeStoredUsername(res.usuario);
        }
      }),
      catchError((err: HttpErrorResponse) => this.handleError(err))
    );
  }

  validateSessionFromBackend(): Observable<boolean> {
    this.cargandoSesion.set(true);
    return this.http
      .get<SessionResponse>(`${API_BASE_URL}/session`, { withCredentials: true })
      .pipe(
        map((res) => {
          if (res.authenticated && res.usuario) {
            this.writeStoredUsername(res.usuario);
            this.cargandoSesion.set(false);
            return true;
          }
          this.clearStoredUsername();
          this.cargandoSesion.set(false);
          return false;
        }),
        catchError(() => {
          this.clearStoredUsername();
          this.cargandoSesion.set(false);
          return of(false);
        })
      );
  }

  logout(): Observable<SessionResponse> {
    return this.ensureCsrfToken().pipe(
      switchMap(() =>
        this.http.post<SessionResponse>(
          `${API_BASE_URL}/logout`,
          {},
          { withCredentials: true }
        )
      ),
      tap(() => this.clearStoredUsername()),
      catchError((err: HttpErrorResponse) => {
        this.clearStoredUsername();
        return this.handleError(err);
      })
    );
  }

  private handleError(err: HttpErrorResponse): Observable<never> {
    const serverMessage =
      typeof err.error === 'object' && err.error?.message
        ? String(err.error.message)
        : '';

    let userMessage = serverMessage;
    if (!userMessage) {
      if (err.status === 0) {
        userMessage = 'No se pudo conectar con el servidor en http://localhost:5286.';
      } else if (err.status === 400) {
        userMessage = 'Datos incompletos o inválidos.';
      } else if (err.status === 401) {
        userMessage = 'Usuario o contraseña incorrectos, o sesión expirada.';
      } else if (err.status === 403) {
        userMessage = 'Solicitud rechazada por protección CSRF.';
      } else {
        userMessage = `Error en la solicitud (HTTP ${err.status}).`;
      }
    }

    return throwError(() => ({ status: err.status, message: userMessage }));
  }
}
