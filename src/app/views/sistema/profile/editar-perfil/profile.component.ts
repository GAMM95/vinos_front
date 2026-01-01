import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  RowComponent,
  ColComponent,
  CardComponent,
  CardBodyComponent,
  CardHeaderComponent,
  BadgeComponent,
  ButtonDirective,
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
} from '@coreui/angular';
import { Usuario } from '../../../../models/usuario';
import { PerfilService } from '../../../../services/sistema/perfil/perfil.service';
import { Router } from '@angular/router';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../../core/services/logger.service';
import { ProfileFormComponent } from './profile-form/profile-form.component';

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
    BadgeComponent,
    ButtonDirective,
    DataStatePanelComponent,
    IconDirective,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ProfileFormComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  usuario: Usuario | null = null; // Usuario autenticado
  cargando = true; // Control del loading
  fotoTemporal: string | null = null; // Foto temporal para preview
  errorMessage: string | null = null; // Mensaje de error
  modalVisible = false; // Visibilidad del modal
  perfilAEditar: Usuario | null = null; // Perfil actualmente editando

  // 🔹 Foto que se muestra en el perfil (SIN GETTER)
  fotoPerfilUrl: string = 'assets/images/avatarSinFoto.png';

  constructor(
    private perfilService: PerfilService,
    private router: Router,
    private logger: LoggerService
  ) {}

  /** Carga inicial del perfil */
  ngOnInit(): void {
    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        this.logger.info('✅ Perfil obtenido:', u);
        this.usuario = u;

        // 🔹 Actualiza la foto una sola vez
        this.actualizarFotoPerfil();

        this.cargando = false;
      },
      error: () => {
        this.logger.error('❌ Error al obtener perfil');
        this.cargando = false;
      },
    });
  }

  /** Actualiza la foto que se muestra en el perfil */
  private actualizarFotoPerfil(): void {
    if (this.fotoTemporal) {
      this.logger.debug('🕒 Mostrando foto temporal');
      this.fotoPerfilUrl = this.fotoTemporal;
      return;
    }

    this.logger.debug('🕒 Mostrando foto de perfil');
    this.fotoPerfilUrl =
      this.usuario?.urlFoto || 'assets/images/avatarSinFoto.png';
  }

  /** Manejar el cambio de foto */
  cambiarFoto(event: any) {
    const archivo = event.target.files[0];

    this.logger.debug('📸 Evento file change:', event);
    this.logger.debug('📁 Archivo seleccionado:', archivo);

    if (!archivo || !this.usuario) {
      this.logger.warn('⚠️ No hay archivo o usuario no cargado');
      alert('No se pudo cargar la imagen');
      return;
    }

    // PREVIEW INMEDIATO
    const reader = new FileReader();
    reader.onload = () => {
      this.logger.debug('👁️ Preview generado');
      this.fotoTemporal = reader.result as string;

      // 🔹 Refresca la imagen mostrada
      this.actualizarFotoPerfil();
    };
    reader.readAsDataURL(archivo);

    this.logger.debug('📸 Archivo cargado');
    alert('Imagen seleccionada, subiendo al servidor...');

    // SUBIR AL BACKEND
    this.perfilService
      .actualizarFoto(this.usuario.idUsuario, archivo)
      .subscribe({
        next: (res) => {
          this.logger.debug('Respuesta del backend:', res);
          if (res.success) {
            this.logger.info('✅ Foto actualizada correctamente');
            alert(
              'Foto actualizada correctamente. Actualice la página para ver la nueva foto.'
            );

            const timestamp = new Date().getTime(); // Para evitar cache

            this.usuario!.rutaFoto = res.data;

            this.usuario!.urlFoto = res.data.startsWith('http')
              ? `${res.data}?v=${timestamp}`
              : `${location.protocol}//${location.hostname}:8080/${res.data}?v=${timestamp}`;

            this.logger.debug(
              '🖼️ Nueva URL de la foto:',
              this.usuario!.urlFoto
            );

            // 🔹 Limpia preview y actualiza imagen final
            this.fotoTemporal = null;
            this.actualizarFotoPerfil();
          } else {
            this.logger.error('❌ Error lógico:', res.message);
            alert('Error al actualizar la foto');
          }
        },
        error: (err) => {
          this.logger.error('❌ Error HTTP al subir foto:', err);
          alert('Error de conexión al subir la foto');
        },
      });
  }

  /** Abrir formulario de edicion de perfil */
  mostrarFormularioEditarPerfil() {
    this.logger.debug('Abriendo formulario de edicion de perfil...');
    this.logger.debug('Datos de perfil:', this.usuario);
    this.modalVisible = true;
  }

  /** Cerrar formulario de edicion de perfil */
  cerrarFormularioEditarPerfil() {
    this.logger.debug('Cerrando formulario de edicion de perfil...');
    this.perfilAEditar = null;
    this.modalVisible = false;
  }
}
