import { Component, OnInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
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
} from '@coreui/angular';
import { Usuario } from '../../../../models/usuario';
import { PerfilService } from '../../../../services/sistema/perfil/perfil.service';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../../core/services/logger.service';
import { ProfileFormComponent } from './profile-form/profile-form.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    NgOptimizedImage,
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

  constructor(
    private perfilService: PerfilService,
    private logger: LoggerService
  ) {}

  /** Carga inicial del perfil */
  ngOnInit(): void {
    this.logger.debug(
      '🔄 Inicializando ProfileComponent, suscribiendo a usuario$'
    );

    // Suscribirse al BehaviorSubject del servicio para actualizar usuario y foto automáticamente
    this.perfilService.usuario$.subscribe((u) => {
      this.logger.debug('📝 Emisión desde usuario$ recibida:', u);
      this.usuario = u;
      this.actualizarFotoPerfil(); // refresca la foto del card
      this.cargando = false;
    });

    // Si aún no hay usuario cargado en el BehaviorSubject, obtener desde el backend
    if (!this.perfilService['usuarioSubject'].value) {
      this.logger.debug(
        '⚠️ No hay usuario cargado, solicitando perfil al backend...'
      );
      this.perfilService.obtenerPerfil().subscribe({
        next: (u) => {
          this.logger.info('✅ Perfil inicial cargado desde backend:', u);
          // El BehaviorSubject ya se actualizará dentro del service
        },
        error: (err) => {
          this.logger.error('❌ Error al obtener perfil inicial:', err);
          this.cargando = false;
          alert('Error al cargar perfil.');
        },
      });
    }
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
      alert('No se pudo cargar la imagen');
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
          if (res.message) alert(res.message); // Mostrar mensaje de respuesta
        },

        error: (err) => {
          const mensaje = err.error?.message || 'Error al actualizar la foto';
          alert(mensaje);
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
          alert('No se pudo recargar el perfil');
          return;
        }

        this.usuario = u;
        this.fotoPerfilUrl = u.urlFoto || 'assets/images/avatarSinFoto.png';
        this.cargando = false;
        this.logger.info('✅ Card de perfil actualizado', u);
      },
      error: () => {
        this.cargando = false;
        alert('Error al recargar el perfil');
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
  cerrarFormularioEditarPerfil(refresh: boolean = false) {
    this.logger.debug('Cerrando formulario de edición de perfil...');
    this.modalVisible = false;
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
        alert('Error al refrescar perfil después de actualizarlo.');
      },
    });
  }
}
