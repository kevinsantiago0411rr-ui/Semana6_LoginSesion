import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

function readCookie(name: string): string | null {
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${encodeURIComponent(name)}=`));
  if (!match) {
    return null;
  }
  return decodeURIComponent(match.split('=').slice(1).join('='));
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  let headers = req.headers;
  const method = req.method.toUpperCase();
  if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
    const xsrfToken = readCookie('XSRF-TOKEN');
    if (xsrfToken && !headers.has('X-XSRF-TOKEN')) {
      headers = headers.set('X-XSRF-TOKEN', xsrfToken);
    }
  }

  const clonedReq = req.clone({
    withCredentials: true,
    headers
  });

  return next(clonedReq).pipe(
    catchError((error: HttpErrorResponse) => {
      const isLoginRequest = req.url.includes('/api/auth/login');
      if (error.status === 401 && !isLoginRequest) {
        authService.clearStoredUsername();
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};
