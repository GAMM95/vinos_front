import { Component, OnInit, AfterViewInit } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../services/sistema/usuario/usuario.service';
import { Usuario } from '../../../models/usuario';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  BadgeComponent,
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
import { UsuarioView } from '../../../models/views/usuarioView';
import { LoggerService } from '../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
@Component({
  selector: 'app-usuario',
  standalone: true,
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.scss'],
  imports: [
    IconDirective,
    CommonModule,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    BadgeComponent,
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
  ],
})
export class UsuarioComponent implements OnInit, AfterViewInit {
  usuarios: Usuario[] = []; // Lista de usuarios
  usuariosView: UsuarioView[] = []; // Lista de usuarios con vista

  loading = true; // Control del loading
  errorMessage: string | null = null; // Mensaje de error
  searchControl: FormControl = new FormControl(''); // Control de búsqueda
  usuarioAEditar: Usuario | null = null; // Usuario actualmente editando
  modalEditarVisible = false; // Visibilidad del modal de edición
  modalRestablecerContrasenaVisible = false; // Visibilidad del modal de restablecimiento de contraseña

  constructor(
    private usuarioService: UsuarioService,
    private logger: LoggerService
  ) {}

  /** Inicializa listeners y lógica reactiva */
  ngOnInit(): void {
    this.setupSearch();
  }

  /** Carga inicial de datos cuando la vista está lista */
  ngAfterViewInit(): void {
    this.cargarUsuarios();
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

  /** Obtiene la lista completa de usuarios */
  cargarUsuarios(): void {
    this.loading = true;

    this.logger.debug('🔄 Cargando usuarios...');
    this.usuarioService.listarUsuarios().subscribe({
      next: (data) => {
        this.usuariosView = data;
        this.loading = false;
        this.logger.info(`✅ Se cargaron ${data.length} usuarios`);
      },
      error: (err) => {
        this.usuariosView = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de las usuarios vendedores registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        this.logger.error('❌ Error al cargar usuarios', err);
        alert('Error al cargar la lista de usuarios.');
      },
    });
  }

  /** Dar de alta a usuario por su ID */
  activar(usuarioId: number) {
    this.logger.info(`🔧 Activando usuario ID: ${usuarioId}`);

    this.usuarioService.activarUsuario(usuarioId).subscribe({
      next: (res) => {
        if (!res) return;
        this.logger.debug(`✅ [UsuarioComponent] ${res.message}`);
        alert(res.message);
        if (res.success) this.cargarUsuarios();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al activar usuario';
        this.logger.error(`❌ Error al activar usuario ${usuarioId}`, err);
        alert(mensaje);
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
        alert(res.message);
        if (res.success) this.cargarUsuarios();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al inactivar usuario';
        this.logger.error(`❌ Error al inactivar usuario ${usuarioId}`, err);
        alert(mensaje);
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
          `✅ Se encontraron ${data.length} usuarios con "${termino}"`
        );
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error al filtrar usuarios', err);
        alert('Error al filtrar usuarios');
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
          alert('No se pudo cargar la información del usuario');
          return;
        }

        this.logger.debug(
          'Usuario completo cargado para edición:',
          usuarioCompleto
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
      'Abriendo formulario de restablecimiento de contraseña...'
    );
    this.logger.debug('Datos de usuario (vista):', usuario);

    this.usuarioService
      .obtenerUsuarioPorId(usuario.idUsuario)
      .subscribe((usuarioCompleto) => {
        if (!usuarioCompleto) {
          alert('No se pudo cargar la información del usuario');
          return;
        }

        this.usuarioAEditar = usuarioCompleto;
        this.modalRestablecerContrasenaVisible = true;
      });
  }

  /** Cerrar formulario de restablecimiento de contraseña */
  cerrarFormularioRestablecerContrasena() {
    this.logger.debug(
      'Cerrando formulario de restablecimiento de contraseña...'
    );
    this.modalRestablecerContrasenaVisible = false;
    this.usuarioAEditar = null;
  }
}
