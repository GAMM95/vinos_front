import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { LoginService } from '../../services/login/login.service';
@Injectable({
  providedIn: 'root',
})
export class LoginGuard implements CanActivate {
  constructor(private authService: LoginService, private router: Router) {}

  // Evita que un usuario logueado vuelva a la pantalla de login o registro.
  canActivate(): boolean {
    if (this.authService.estaLogeado()) {
      this.router.navigate(['/dashboard']);
      return false; // Bloquea el acceso al login
    }
    return true; // Permite el acceso al login
  }
}
