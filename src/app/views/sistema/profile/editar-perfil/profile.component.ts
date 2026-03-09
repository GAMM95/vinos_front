import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  RowComponent,
  ColComponent,
  CardComponent,
  CardBodyComponent,
  CardHeaderComponent,
  ButtonDirective,
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  CarouselComponent,
  CarouselIndicatorsComponent,
  CarouselInnerComponent,
  CarouselItemComponent,
  CarouselControlComponent,
  TooltipDirective,
  FormModule,
} from '@coreui/angular';
import { Usuario } from '../../../../models/usuario';
import { PerfilService } from '../../../../services/sistema/perfil/perfil.service';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../../core/services/logger.service';
import { ProfileFormComponent } from './profile-form/profile-form.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { Rol, ROL_BADGE_CLASS, ROL_LABEL } from '../../../../models/enum/rol';
import { EstadoRegistro, ESTADO_REGISTRO_BADGE_CLASS, ESTADO_REGISTRO_LABEL } from '../../../../models/enum/estadoRegistro';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    CardHeaderComponent,
    ButtonDirective,
    DataStatePanelComponent,
    IconDirective,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,

    TooltipDirective,
    // Carousel
    CarouselComponent,
    CarouselIndicatorsComponent,
    CarouselInnerComponent,
    CarouselItemComponent,
    CarouselControlComponent,

    ProfileFormComponent,
    FormModule,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  usuario: Usuario | null = null; // Usuario autenticado
  cargando = true; // Control del loading
  fotoTemporal: string | null = null; // Foto temporal para preview
  errorMessage: string = ''; // Mensaje de error
  modalVisible = false; // Visibilidad del modal
  perfilAEditar: Usuario | null = null; // Perfil actualmente editando

  // Foto que se muestra en el perfil
  fotoPerfilUrl: string = 'assets/images/avatarSinFoto.png';

  rolBadgeClass = ROL_BADGE_CLASS;
  rolLabel = ROL_LABEL;

  estadoBadgeClass = ESTADO_REGISTRO_BADGE_CLASS;
  estadoRegistroLabel = ESTADO_REGISTRO_LABEL;

  constructor(
    private perfilService: PerfilService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) { }

  /** Carga inicial del perfil */
  ngOnInit(): void {
    this.logger.debug('🔄 Inicializando ProfileComponent');

    // 1️⃣ Escuchar cambios de usuario
    this.perfilService.usuario$.subscribe((u) => {
      this.logger.debug('📝 Usuario recibido en profile:', u);
      this.usuario = u;
      this.actualizarFotoPerfil();
      this.cargando = false;
    });

    // 2️⃣ SIEMPRE cargar perfil al iniciar
    this.logger.debug('🔄 Solicitando perfil al iniciar profile');

    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        this.logger.info('✅ Perfil cargado en profile:', u);
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar perfil:', err);
        this.cargando = false;
        this.errorMessage = 'Error al cargar perfil.';
      },
    });
  }

  /** Actualiza la foto que se muestra en el perfil (preview o backend) */
  private actualizarFotoPerfil(): void {
    if (this.fotoTemporal) {
      this.logger.debug('🕒 Mostrando foto temporal');
      this.fotoPerfilUrl = this.fotoTemporal; // preview
    } else {
      this.logger.debug('🕒 Mostrando foto de perfil');
      this.fotoPerfilUrl =
        this.usuario?.urlFoto || 'assets/images/avatarSinFoto.png'; // foto real
    }
  }

  /** Manejar el cambio de foto */
  cambiarFoto(event: any) {
    const archivo = event.target.files[0];

    if (!archivo || !this.usuario) {
      this.logger.warn('⚠️ No hay archivo o usuario no cargado');
      this.notify.warning('No se pudo cargar la imagen');
      return;
    }

    this.logger.debug('📸 Archivo seleccionado:', archivo);

    // PREVIEW INMEDIATO
    const reader = new FileReader();
    reader.onload = () => {
      this.fotoTemporal = reader.result as string;
      this.actualizarFotoPerfil();
    };
    reader.readAsDataURL(archivo);

    // SUBIDA AL BACKEND
    this.perfilService
      .actualizarFoto(this.usuario.idUsuario, archivo)
      .subscribe({
        next: (res) => {
          if (res.success) {
            const timestamp = new Date().getTime();

            // Actualiza usuario con la nueva ruta de foto
            this.usuario!.rutaFoto = res.data;
            this.usuario!.urlFoto = res.data.startsWith('http')
              ? `${res.data}?v=${timestamp}`
              : `${location.protocol}//${location.hostname}:8080/${res.data}?v=${timestamp}`;

            // Limpiamos preview y refrescamos el card completo
            this.fotoTemporal = null;
            this.actualizarFotoPerfil(); // Actualiza la imagen en el card
            this.refrescarCardFotoPerfil(); // Refresca todos los datos del card
          }
          if (res.message) this.notify.success(res.message); // Mostrar mensaje de respuesta
        },

        error: (err) => {
          const mensaje = err.error?.message || 'Error al actualizar la foto';
          this.notify.error(mensaje);
          this.logger.error('❌ Error al subir la foto');
        },
      });
  }

  /** Refrescar card completo del perfil */
  refrescarCardFotoPerfil() {
    this.cargando = true;

    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        if (!u) {
          this.cargando = false;
          this.logger.warn('⚠️ No se obtuvo perfil');
          this.notify.warning('No se pudo recargar el perfil');
          return;
        }

        this.usuario = u;
        this.fotoPerfilUrl = u.urlFoto || 'assets/images/avatarSinFoto.png';
        this.cargando = false;
        this.logger.info('✅ Card de perfil actualizado', u);
      },
      error: () => {
        this.cargando = false;
        this.notify.error('Error al recargar el perfil');
        this.logger.error('❌ Error al recargar el perfil');
      },
    });
  }

  /** Abrir formulario de edicion de perfil */
  mostrarFormularioEditarPerfil() {
    this.logger.debug('Abriendo formulario de edición de perfil...');
    this.logger.debug('Datos de perfil:', this.usuario);
    if (this.usuario) {
      this.perfilAEditar = { ...this.usuario } as Usuario;
      this.modalVisible = true;
    }
  }

  /** Cerrar formulario de edicion de perfil */
  // cerrarFormularioEditarPerfil(refresh: boolean = false) {
  //   this.logger.debug('Cerrando formulario de edición de perfil...');
  //   this.modalVisible = false;
  // }

  cerrarFormularioEditarPerfil() {
    this.logger.debug('Cerrando formulario de edición de perfil...');
    this.modalVisible = false;
    this.perfilAEditar = null;
  }

  /** Refresca el perfil después de actualizarlo */
  refrescarPerfilDetalle() {
    this.cargando = true;
    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        this.logger.info('✅ Perfil actualizado:', u);
        this.usuario = u;
        this.actualizarFotoPerfil(); // Actualiza la foto si cambió
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
        this.notify.error('Error al refrescar perfil después de actualizarlo.');
      },
    });
  }


  /** Helpers */
  normalizeRol(rol: string): Rol {
    return rol.toUpperCase() as Rol;
  }

  normalizeEstado(estado: string): EstadoRegistro {
    return estado.toUpperCase() as EstadoRegistro;
  }
}
