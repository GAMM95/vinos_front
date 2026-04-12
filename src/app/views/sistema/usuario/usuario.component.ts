import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { UsuarioService } from '../../../services/sistema/usuario/usuario.service';
import { Usuario } from '../../../models/usuario';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  ButtonDirective,
  TableDirective,
  FormFloatingDirective,
  FormControlDirective,
  FormLabelDirective,
  TooltipDirective,
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalModule,
  AccordionButtonDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
} from '@coreui/angular';
import { UsuarioFormComponent } from './usuario-form/usuario-form.component';
import { RestablecerContrasenaFormComponent } from './restablecer-contrasena-form/restablecer-contrasena-form.component';
import { UsuarioView } from '../../../models/dto/views/usuarioView';
import { LoggerService } from '../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { SucursalCbo } from '../../../models/dto/dropdowns/sucursalCbo';
import { ComboService } from '../../../services/combos/combo.service';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { ESTADO_REGISTRO_BADGE_CLASS, ESTADO_REGISTRO_LABEL, EstadoRegistro } from '../../../models/enum/estadoRegistro';

import { inject, OnDestroy } from '@angular/core';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { startWith, switchMap, Subscription } from 'rxjs';

@Component({
  selector: 'app-usuario',
  standalone: true,
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.scss'],
  imports: [
    CommonModule,
    IconDirective,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ButtonDirective,
    TableDirective,
    FormFloatingDirective,
    FormControlDirective,
    FormLabelDirective,
    ReactiveFormsModule,
    TooltipDirective,
    FormsModule,
    DataStatePanelComponent,
    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalModule,
    UsuarioFormComponent,
    RestablecerContrasenaFormComponent,
    AccordionButtonDirective,
    AccordionComponent,
    AccordionItemComponent,
    TemplateIdDirective,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    AppPaginationComponent,
  ],
})
export class UsuarioComponent implements OnInit, AfterViewInit, OnDestroy {

  private websocketService = inject(WebsocketService);
  private subscription?: Subscription;

  // Paginas y paginacion
  paginaActual = 1;
  limite = 5;
  totalPaginas = 1;
  totalRegistros = 0;
  maxPaginasVisibles = 5;

  usuarios: Usuario[] = []; // Lista de usuarios
  usuariosView: UsuarioView[] = []; // Lista de usuarios con vista
  sucursales: SucursalCbo[] = []; // Lista de sucursales para el combo

  loading = true; // Control del loading
  errorMessage: string | null = null; // Mensaje de error
  searchControl: FormControl = new FormControl(''); // Control de búsqueda
  usuarioAEditar: Usuario | null = null; // Usuario actualmente editando
  modalEditarVisible = false; // Visibilidad del modal de edición
  modalRestablecerContrasenaVisible = false; // Visibilidad del modal de restablecimiento de contraseña

  // Estados
  estadoBadgeClass = ESTADO_REGISTRO_BADGE_CLASS;
  estadoRegistroLabel = ESTADO_REGISTRO_LABEL;

  constructor(
    private usuarioService: UsuarioService,
    private comboService: ComboService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) { }

  /** Inicializa listeners y lógica reactiva */
  ngOnInit(): void {
    this.websocketService.connect();
    this.setupSearch();
    this.initStream();
  }

  private initStream(): void {
    this.subscription = this.websocketService.usuario$.pipe(
      startWith(null),
      switchMap(() =>
        this.usuarioService.listarUsuariosPaginados(this.paginaActual, this.limite)
      )
    ).subscribe({
      next: (res) => {
        this.usuariosView = res.usuarios;
        this.totalPaginas = res.totalPaginas;
        this.totalRegistros = res.totalRegistros;
        this.loading = false;
        this.errorMessage = null;
      },
      error: (err) => {
        this.usuariosView = [];
        this.loading = false;
        this.errorMessage = 'No fue posible cargar la página de usuarios.';
        this.logger.error('❌ Error stream usuarios', err);
        this.notify.error(err.error?.message || 'Error inesperado');
      }
    });
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  /** Carga inicial de datos cuando la vista está lista */
  ngAfterViewInit(): void {
    this.cargarUsuarios();
    this.cargarSucursales();
  }

  cargarSucursales() {
    this.comboService.listarCboSucursal().subscribe((res) => {
      this.sucursales = res;
    });
  }

  /** Configuración de búsqueda */
  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) {
          this.cargarUsuarios();
        } else {
          this.filtrarUsuarios(termino);
        }
      });
  }

  /** Asignar sucursal a usuario */
  asignarSucursal(usuario: UsuarioView) {
    if (!usuario.idSucursal) return;
    this.usuarioService
      .activarUsuario(usuario.idUsuario, usuario.idSucursal)
      .subscribe((res) => {
        if (res.success) {
          this.logger.info(
            `Sucursal asignada a ${usuario.username}: ${res.message}`,
          );
          this.notify.success(res.message);
        } else {
          this.logger.error(
            `Error asignando sucursal a ${usuario.username}: ${res.message}`,
          );
          this.notify.error(res.message);
        }
        this.cargarUsuarios(); // opcional, refresca la tabla
      });
  }

  /** Carga los usuarios de una página específica */
  cargarUsuarios(): void {
    this.loading = true;

    this.logger.debug(`🔄 Cargando usuarios - página ${this.paginaActual}...`);
    this.usuarioService
      .listarUsuariosPaginados(this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.usuariosView = res.usuarios; // usuarios de la página
          this.totalPaginas = res.totalPaginas; // total de páginas
          this.totalRegistros = res.totalRegistros; // total de registros
          this.loading = false;
          this.errorMessage = null; // limpiar mensaje de error si todo OK
          this.logger.info(
            `✅ Página ${this.paginaActual} cargada, ${res.usuarios.length} usuarios`,
          );
        },
        error: (err) => {
          this.usuariosView = [];
          this.loading = false;
          this.errorMessage =
            'No fue posible cargar la página de usuarios. Intenta nuevamente más tarde.'; // preservando errorMessage
          this.logger.error('❌ Error al cargar usuarios paginados', err);
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
  }

  /** Cambiar página */
  cambiarPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaActual = pagina;
    this.cargarUsuarios();
  }

  /** Dar de alta a usuario por su ID */
  activar(usuario: UsuarioView) {
    if (!usuario.idUsuario || !usuario.idSucursal) {
      this.notify.warning(
        'No se puede activar el usuario: falta información de Sucursal.',
      );
      return;
    }

    this.logger.info(`🔧 Activando usuario ID: ${usuario.idUsuario}`);

    this.usuarioService
      .activarUsuario(usuario.idUsuario, usuario.idSucursal)
      .subscribe({
        next: (res) => {
          if (!res) return;
          this.logger.debug(`✅ [UsuarioComponent] ${res.message}`);
          if (res.success) {
            this.notify.success(res.message);
            this.cargarUsuarios();
          } else {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al activar usuario');
          }
        },
        error: (err) => {
          const mensaje = err.error?.message || 'Error al activar usuario';
          this.logger.error(
            `❌ Error al activar usuario ${usuario.idUsuario}`,
            err,
          );
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
  }

  /** Dar de baja a usuario por su ID */
  inactivar(usuarioId: number) {
    this.logger.info(`🔧 Inactivando usuario ID: ${usuarioId}`);

    this.usuarioService.inactivarUsuario(usuarioId).subscribe({
      next: (res) => {
        if (!res) return;
        this.logger.debug(`✅ [UsuarioComponent] ${res.message}`);

        if (res.success) {
          this.notify.success(res.message);
          this.cargarUsuarios();
        } else {
          this.notify.warning(res.message);
          this.logger.warn('⚠️ Error al inactivar usuario');
        }
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al inactivar usuario';
        this.logger.error(`❌ Error al inactivar usuario ${usuarioId}`, err);
        this.notify.error(err.error?.message || 'Error inesperado');
      },
    });
  }

  /** Filtrar usuarios según término de búsqueda */
  private filtrarUsuarios(termino: string) {
    this.loading = true;

    this.logger.debug(`🔎 Filtrando usuarios por: ${termino}`);
    this.usuarioService.filtrarUsuarios(termino).subscribe({
      next: (data) => {
        this.usuariosView = data;
        this.loading = false;
        this.logger.info(
          `✅ Se encontraron ${data.length} usuarios con "${termino}"`,
        );
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error al filtrar usuarios', err);
        this.notify.error(err.error?.message || 'Error inesperado');
      },
    });
  }

  /** Abrir formulario de edición de usuario */
  mostrarFormularioEdicionUsuario(usuario: UsuarioView) {
    this.logger.debug('Abriendo formulario de edición de usuario...');
    this.logger.debug('Datos de usuario (lista):', usuario);

    this.usuarioService
      .obtenerUsuarioPorId(usuario.idUsuario!)
      .subscribe((usuarioCompleto) => {
        if (!usuarioCompleto) {
          this.notify.warning('No se pudo cargar la información del usuario');
          return;
        }

        this.logger.debug(
          'Usuario completo cargado para edición:',
          usuarioCompleto,
        );

        this.usuarioAEditar = usuarioCompleto;
        this.modalEditarVisible = true;
      });
  }

  /** Cerrar formulario de edición de usuario */
  cerrarFormularioEdicionUsuario() {
    this.logger.debug('Cerrando formulario de edición de usuario...');
    this.modalEditarVisible = false;
    this.usuarioAEditar = null;
  }

  /** Abrir formulario de restablecimiento de contraseña */
  mostrarFormularioRestablecerContrasena(usuario: UsuarioView) {
    this.logger.debug(
      'Abriendo formulario de restablecimiento de contraseña...',
    );
    this.logger.debug('Datos de usuario (vista):', usuario);

    this.usuarioService
      .obtenerUsuarioPorId(usuario.idUsuario)
      .subscribe((usuarioCompleto) => {
        if (!usuarioCompleto) {
          this.notify.warning('No se pudo cargar la información del usuario');
          return;
        }

        this.usuarioAEditar = usuarioCompleto;
        this.modalRestablecerContrasenaVisible = true;
      });
  }

  /** Cerrar formulario de restablecimiento de contraseña */
  cerrarFormularioRestablecerContrasena() {
    this.logger.debug(
      'Cerrando formulario de restablecimiento de contraseña...',
    );
    this.modalRestablecerContrasenaVisible = false;
    this.usuarioAEditar = null;
  }

  /** Helpers */
  normalizeEstado(estado: string): EstadoRegistro {
    return estado.toUpperCase() as EstadoRegistro;
  }
}
