import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { LoginService } from '../services/login/login.service';
import { Rol } from '../../models/enum/rol';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(
    private loginService: LoginService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const rolesPermitidos = route.data['roles'] as Rol[];
    const rolUsuario = this.loginService.obtenerRol();

    if (!rolUsuario || !rolesPermitidos.includes(rolUsuario)) {
      this.router.navigate(['/dashboard']);
      return false;
    }

    return true;
  }
}
