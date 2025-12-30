import { Component, inject } from '@angular/core';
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

function isOverflown(element: HTMLElement) {
  return (
    element.scrollHeight > element.clientHeight ||
    element.scrollWidth > element.clientWidth
  );
}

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
export class DefaultLayoutComponent {
  private loginService = inject(LoginService);

  // Estados para el dialog de logout
  mostrarConfirmLogout = false;
  loadingLogout = false;

  mostrarConfirmacionLogout(): void {
    console.log('🧨 Solicitud de cierre de sesión');
    this.resetConfirmLogout();
    setTimeout(() => {
      this.mostrarConfirmLogout = true;
    });
  }

  /** Resetear confirmación de cierre de sesión */
  resetConfirmLogout(): void {
    console.log('🔁 Reset confirm dialog');
    this.mostrarConfirmLogout = false;
    this.loadingLogout = false;
  }

  /** Confirmar cierre de sesión */
  confirmarLogout(): void {
    this.loadingLogout = true;
    this.loginService.logout();
  }
  
  public navItems = [...navItems];
}
