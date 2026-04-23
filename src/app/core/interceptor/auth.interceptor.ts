import { Injectable, Injector } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse,
} from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { LoginService } from '../../auth/services/login/login.service';

// @Injectable()
// export class AuthInterceptor implements HttpInterceptor {
//   private tokenKey = 'token';

//   constructor(
//     private router: Router,
//     private loginService: LoginService,
//     private toastr: ToastrService
//   ) { }

//   intercept(req: HttpRequest<any>, next: HttpHandler) {

//     // 🔥 EXCLUIR LOGIN Y RECUPERACIÓN DE PASSWORD
//     if (req.url.includes('/api/v1/auth/sesion') || req.url.includes('/auth/password')) {
//       return next.handle(req);
//     }

//     const token = localStorage.getItem(this.tokenKey);

//     const cloned = token
//       ? req.clone({
//         setHeaders: {
//           Authorization: `Bearer ${token}`,
//         },
//       })
//       : req;

//     return next.handle(cloned).pipe(
//       catchError((error: HttpErrorResponse) => {

//         if (
//           error.status === 401 &&
//           token &&
//           !this.loginService.isLoginInProgress
//         ) {
//           localStorage.removeItem(this.tokenKey);
//           this.toastr.warning('Sesión expirada');
//           this.router.navigate(['/login'], { queryParams: { expired: '1' } });
//         }

//         return throwError(() => error);
//       })
//     );
//   }
// }
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  private tokenKey = 'token';

  constructor(
    private router: Router,
    private toastr: ToastrService,
    private injector: Injector // ✅
  ) {}

  intercept(req: HttpRequest<any>, next: HttpHandler) {

    if (req.url.includes('/api/v1/auth/sesion') || req.url.includes('/auth/password')) {
      return next.handle(req);
    }

    const token = localStorage.getItem(this.tokenKey);

    const cloned = token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

    return next.handle(cloned).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401 && token) {

          // 🔥 AQUÍ está la magia
          const loginService = this.injector.get(LoginService);

          if (!loginService.isLoginInProgress) {
            localStorage.removeItem(this.tokenKey);

            this.toastr.warning('Sesión expirada');
            this.router.navigate(['/login'], { queryParams: { expired: '1' } });
          }
        }

        return throwError(() => error);
      })
    );
  }
}