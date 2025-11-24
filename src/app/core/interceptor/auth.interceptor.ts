import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private tokenKey = 'token';

  constructor(private router: Router) {}

  intercept(
    req: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
    const token = localStorage.getItem(this.tokenKey);

    const cloned = token
      ? req.clone({
          setHeaders: { Authorization: `Bearer ${token}` },
        })
      : req;

    return next.handle(cloned).pipe(
      catchError((error: HttpErrorResponse) => {
        // Detecta token expirado o inválido
        if (
          error.status === 401 ||
          (error.error?.message && error.error.message.includes('ha expirado'))
        ) {
          localStorage.removeItem(this.tokenKey);

          this.router.navigate(['/login'], { queryParams: { expired: '1' } });
        }

        return throwError(() => error);
      })
    );
  }
}
