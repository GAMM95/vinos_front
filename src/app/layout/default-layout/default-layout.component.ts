import { Component, inject, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { NgScrollbar } from 'ngx-scrollbar';
import { LoginService } from '../../auth/services/login/login.service';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { IconDirective } from '@coreui/icons-angular';
import {
  ContainerComponent,
  ShadowOnScrollDirective,
  SidebarBrandComponent,
  SidebarComponent,
  SidebarFooterComponent,
  SidebarHeaderComponent,
  SidebarNavComponent,
  SidebarToggleDirective,
  SidebarTogglerDirective,
} from '@coreui/angular';

import { DefaultFooterComponent, DefaultHeaderComponent } from './';
import { navItems } from './_nav';
import { Rol } from '../../models/enum/rol';
import { NavItem } from './nav-Item';
import { PerfilService } from '../../services/sistema/perfil/perfil.service';
import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-dashboard',
  templateUrl: './default-layout.component.html',
  styleUrls: ['./default-layout.component.scss'],
  imports: [
    SidebarComponent,
    SidebarHeaderComponent,
    SidebarBrandComponent,
    SidebarNavComponent,
    SidebarFooterComponent,
    SidebarToggleDirective,
    SidebarTogglerDirective,
    ContainerComponent,
    DefaultFooterComponent,
    DefaultHeaderComponent,
    IconDirective,
    NgScrollbar,
    RouterOutlet,
    RouterLink,
    ShadowOnScrollDirective,
    ConfirmDialogComponent,
  ],
})
export class DefaultLayoutComponent implements OnInit {
  private perfilService = inject(PerfilService);
  private loginService = inject(LoginService);

  // Sidebar filtrado por rol
  public navItems: NavItem[] = [];

  mostrarConfirmLogout = false;
  loadingLogout = false;

  ngOnInit(): void {
    // 🔹 Suscribirse al usuario real en memoria
    this.perfilService.usuario$.subscribe((usuario: Usuario | null) => {
      const rol = usuario?.rol ?? null;

      // 🔄 Recalcular menú cada vez que cambie el usuario/rol
      this.navItems = this.filtrarNav(navItems, rol);
    });

    // 🔹 Si aún no hay usuario en memoria pero hay token, forzar carga
    if (!this.perfilService.getUsuario() && this.loginService.estaLogeado()) {
      this.perfilService.obtenerPerfil().subscribe();
    }
  }

  // LÓGICA DE MENÚ POR ROL (NO SE TOCA)
  private filtrarNav(items: NavItem[], rol: Rol | null): NavItem[] {
    return items
      .filter((item) => !item.roles || item.roles.includes(rol as Rol))
      .map((item) => ({
        ...item,
        children: item.children
          ? this.filtrarNav(item.children, rol)
          : undefined,
      }));
  }

  // LOGOUT (SIN CAMBIOS)
  mostrarConfirmacionLogout(): void {
    this.resetConfirmLogout();
    setTimeout(() => {
      this.mostrarConfirmLogout = true;
    });
  }

  resetConfirmLogout(): void {
    this.mostrarConfirmLogout = false;
    this.loadingLogout = false;
  }

  confirmarLogout(): void {
    this.loadingLogout = true;
    this.loginService.logout();
  }
}
