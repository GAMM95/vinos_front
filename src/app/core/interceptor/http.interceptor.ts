import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';

@Injectable()
export class ApiInterceptor implements HttpInterceptor {

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    // 🔐 1. Obtener token (ajústalo a tu storage real)
    const token = localStorage.getItem('token');

    // 🔄 2. Clonar request y agregar headers
    const authReq = req.clone({
      setHeaders: {
        ...(token && { Authorization: `Bearer ${token}` }),
        'Content-Type': 'application/json'
      }
    });

    // 🚀 3. Ejecutar request + manejo de errores global
    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {

        // 🔴 Manejo centralizado
        if (error.status === 401) {
          console.error('❌ No autorizado');
          // aquí podrías redirigir a login
        }

        if (error.status === 403) {
          console.error('⛔ Acceso prohibido');
        }

        if (error.status >= 500) {
          console.error('💥 Error del servidor');
        }

        return throwError(() => error);
      })
    );
  }
}