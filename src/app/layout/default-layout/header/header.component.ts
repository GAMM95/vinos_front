import { NgTemplateOutlet, CommonModule } from '@angular/common';
import {
  Component,
  computed,
  EventEmitter,
  Output,
  inject,
  input,
  OnInit,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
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
  ],
})
export class DefaultHeaderComponent extends HeaderComponent implements OnInit {
  private perfilService = inject(PerfilService);
  private logger = inject(LoggerService);

  @Output() logoutRequested = new EventEmitter<void>();

  usuario: Usuario | null = null; // Usuario mostrado en el header
  cargando = true; // Indica si se está cargando el perfil

  readonly #colorModeService = inject(ColorModeService);
  readonly colorMode = this.#colorModeService.colorMode;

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

  public newMessages = [
    {
      id: 0,
      from: 'Jessica Williams',
      avatar: '7.jpg',
      status: 'success',
      title: 'Urgent: System Maintenance Tonight',
      time: 'Just now',
      link: 'apps/email/inbox/message',
      message:
        "Attention team, we'll be conducting critical system maintenance tonight from 10 PM to 2 AM...",
    },
    {
      id: 1,
      from: 'Richard Johnson',
      avatar: '6.jpg',
      status: 'warning',
      title: 'Project Update: Milestone Achieved',
      time: '5 minutes ago',
      link: 'apps/email/inbox/message',
      message:
        "Kudos on hitting sales targets last quarter! Let's keep the momentum...",
    },
  ];

  public newNotifications = [
    {
      id: 0,
      title: 'New user registered',
      icon: 'cilUserFollow',
      color: 'success',
    },
    { id: 1, title: 'User deleted', icon: 'cilUserUnfollow', color: 'danger' },
    {
      id: 2,
      title: 'Sales report is ready',
      icon: 'cilChartPie',
      color: 'info',
    },
  ];

  public newStatus = [
    {
      id: 0,
      title: 'CPU Usage',
      value: 25,
      color: 'info',
      details: '348 Processes. 1/4 Cores.',
    },
    {
      id: 1,
      title: 'Memory Usage',
      value: 70,
      color: 'warning',
      details: '11444GB/16384MB',
    },
  ];

  public newTasks = [
    { id: 0, title: 'Upgrade NPM', value: 0, color: 'info' },
    { id: 1, title: 'ReactJS Version', value: 25, color: 'danger' },
    { id: 2, title: 'VueJS Version', value: 50, color: 'warning' },
    { id: 3, title: 'Add new layouts', value: 75, color: 'info' },
    { id: 4, title: 'Angular Version', value: 100, color: 'success' },
  ];

  /** Inicializar componente */
  ngOnInit(): void {
    this.logger.debug(
      '🔄 Inicializando DefaultHeaderComponent, suscribiendo a usuario$'
    );

    // Suscribirse al BehaviorSubject del servicio para actualizar usuario y foto automáticamente
    this.perfilService.usuario$.subscribe((u) => {
      this.logger.debug('📝 Usuario recibido en header:', u);
      this.usuario = u;
      this.cargando = false;
    });

    // Si aún no hay usuario cargado en el BehaviorSubject, solicitar perfil al backend
    if (!this.perfilService['usuarioSubject'].getValue()) {
      // usar getValue() del BehaviorSubject
      this.logger.debug(
        '⚠️ No hay usuario en header, solicitando perfil al backend...'
      );
      this.perfilService.obtenerPerfil().subscribe({
        next: (u) => {
          this.logger.info(
            '✅ Perfil inicial cargado en header desde backend:',
            u
          );
          // El BehaviorSubject ya notificará automáticamente a la suscripción
        },
        error: (err) => {
          this.logger.error(
            '❌ Error al obtener perfil inicial en header:',
            err
          );
          this.cargando = false;
        },
      });
    }
  }
  
  /** Solicitar cierre de sesión */
  solicitarLogout() {
    this.logger.info('🔑 Solicitando cierre de sesión...');
    this.logoutRequested.emit();
  }
}
