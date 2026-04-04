import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { LoginService } from "../../auth/services/login/login.service";
import { Rol } from "../../models/enum/rol";


@Component({
  standalone: true,
  selector: 'dashboard-redirect.component',
  template: ``,
})
export class DashboardRedirectComponent {
  private router = inject(Router);
  private authService = inject(LoginService);

  ngOnInit(): void {
    const rol = this.authService.obtenerRol();

    if (rol === Rol.Administrador) {
      this.router.navigate(['/dashboard/admin']);
    } else if (rol === Rol.Vendedor) {
      this.router.navigate(['/dashboard/user']);
    } else {
      this.router.navigate(['/login']);
    }
  }
}