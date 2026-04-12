import { NgTemplateOutlet, CommonModule } from '@angular/common';
import {
  Component,
  computed,
  EventEmitter,
  Output,
  inject,
  input,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Subscription } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import {
  BreadcrumbRouterComponent,
  ColorModeService,
  ContainerComponent,
  DropdownComponent,
  DropdownDividerDirective,
  DropdownHeaderDirective,
  DropdownItemDirective,
  DropdownMenuDirective,
  DropdownToggleDirective,
  HeaderComponent,
  HeaderNavComponent,
  HeaderTogglerDirective,
  NavItemComponent,
  NavLinkDirective,
  SidebarToggleDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { PerfilService } from '../../../services/sistema/perfil/perfil.service';
import { Usuario } from '../../../models/usuario';
import { Rol, ROL_BADGE_CLASS, ROL_LABEL } from '../../../models/enum/rol';
import { NavItem } from '../nav-Item';
import { NotificacionDropdownComponent } from '../../../shared/components/notificacion-dropdown/notificacion-dropdown.component';

@Component({
  selector: 'app-default-header',
  standalone: true,
  templateUrl: './header.component.html',
  imports: [
    CommonModule,
    ContainerComponent,
    HeaderTogglerDirective,
    SidebarToggleDirective,
    IconDirective,
    HeaderNavComponent,
    NavItemComponent,
    NavLinkDirective,
    RouterLink,
    RouterLinkActive,
    NgTemplateOutlet,
    BreadcrumbRouterComponent,
    DropdownComponent,
    DropdownToggleDirective,
    DropdownMenuDirective,
    DropdownHeaderDirective,
    DropdownItemDirective,
    DropdownDividerDirective,
    NotificacionDropdownComponent,
  ],
})
export class DefaultHeaderComponent
  extends HeaderComponent
  implements OnInit, OnDestroy {
  private perfilService = inject(PerfilService);
  private logger = inject(LoggerService);

  private sub?: Subscription;

  @Output() logoutRequested = new EventEmitter<void>();

  usuario: Usuario | null = null;
  cargando = true;

  // Array con los items de la navegación
  headerItems: NavItem[] = [
    { name: 'Inicio', url: '/dashboard' }, // todos los roles
    { name: 'Usuarios', url: '/sistema/usuarios', roles: [Rol.Administrador] }, // solo administradores
    { name: 'Ajustes', url: '/sistema/ajustes/cambiar-contrasena' }, // todos los roles
  ];

  readonly Rol = Rol; // Exponer el enum Rol al template
  readonly #colorModeService = inject(ColorModeService);
  readonly colorMode = this.#colorModeService.colorMode;

  rolBadgeClass = ROL_BADGE_CLASS;
  rolLabel = ROL_LABEL;

  readonly colorModes = [
    { name: 'light', text: 'Claro', icon: 'cilSun' },
    { name: 'dark', text: 'Oscuro', icon: 'cilMoon' },
    { name: 'auto', text: 'Auto', icon: 'cilContrast' },
  ];

  readonly icons = computed(() => {
    const currentMode = this.colorMode();
    return (
      this.colorModes.find((mode) => mode.name === currentMode)?.icon ??
      'cilSun'
    );
  });

  sidebarId = input('sidebar1');

  // Inicializar componente
  ngOnInit(): void {
    this.logger.debug('🔄 Inicializando DefaultHeaderComponent');

    // 1️⃣ Escuchar SIEMPRE el usuario en memoria
    this.perfilService.usuario$.subscribe((u) => {
      this.logger.debug('📝 Usuario recibido en header:', u);
      this.usuario = u;
      this.cargando = false;
    });

    // 2️⃣ SIEMPRE intentar cargar perfil al iniciar (refresh-safe)
    this.logger.debug('🔄 Solicitando perfil al iniciar header');

    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        this.logger.info('✅ Perfil cargado en header:', u);
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar perfil en header:', err);
        this.cargando = false;
      },
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  solicitarLogout() {
    this.logoutRequested.emit();
  }

  /** Devuelve si el usuario tiene el rol especificado */
  hasRole(roles?: Rol[]): boolean {
    if (!roles || roles.length === 0) return true;
    return this.usuario ? roles.includes(this.usuario.rol as Rol) : false;
  }

  get visibleHeaderItems(): NavItem[] {
    return this.headerItems.filter((item) => this.hasRole(item.roles));
  }

  /** Helpers */
  normalizeRol(rol: string): Rol {
    return rol.toUpperCase() as Rol;
  }
}
