// import { Injectable } from '@angular/core';
// import { CanActivate, Router } from '@angular/router';
// import { LoginService } from '../services/login/login.service';

// @Injectable({
//   providedIn: 'root',
// })
// export class AuthGuard implements CanActivate {
//   constructor(private loginService: LoginService, private router: Router) {}

//   // Si el usuario está logueado, permite el acceso. Caso contrario, redirige al login.
//   canActivate(): boolean {
//     if (this.loginService.estaLogeado()) {
//       return true;
//     } else {
//       this.router.navigate(['/']);
//       return false;
//     }
//   }
// }
import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { LoginService } from '../services/login/login.service';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private loginService: LoginService, private router: Router) {}

  canActivate(): boolean | UrlTree {
    return this.loginService.estaLogeado()
      ? true
      : this.router.createUrlTree(['/login']);
  }
}
