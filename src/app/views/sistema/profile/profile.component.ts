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
} from '@coreui/angular';
import { Usuario } from '../../../models/usuario';
import { PerfilService } from '../../../services/sistema/perfil/perfil.service';
import { Router } from '@angular/router';
import { InfoPanelComponent } from '../../../shared/components/info-panel/info-panel.component';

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
    InfoPanelComponent,
    IconDirective,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  usuario: Usuario | null = null; // Usuario autenticado
  cargando = true; // Control del loading
  fotoTemporal: string | null = null; // Foto temporal para preview

  constructor(private perfilService: PerfilService, private router: Router) {}

  /** Carga inicial del perfil */
  ngOnInit(): void {
    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        console.log('✅ Perfil obtenido:', u);
        this.usuario = u;
        this.cargando = false;
      },
      error: () => {
        console.error('❌ Error al obtener perfil');
        this.cargando = false;
      },
    });
  }

  /** Foto que se muestra en el perfil */
  get fotoPerfil(): string {
    if (this.fotoTemporal) {
       console.log('🕒 Mostrando foto temporal');
      return this.fotoTemporal;
    }

    return this.usuario?.urlFoto || 'assets/images/avatarSinFoto.png';
  }

  /** Manejar el cambio de foto */
  cambiarFoto(event: any) {
    const archivo = event.target.files[0];

    console.log('📸 Evento file change:', event);
    console.log('📁 Archivo seleccionado:', archivo);

    if (!archivo || !this.usuario) {
      console.warn('⚠️ No hay archivo o usuario no cargado');
      alert('No se pudo cargar la imagen');
      return;
    }

    // PREVIEW INMEDIATO
    const reader = new FileReader();
    reader.onload = () => {
      console.log('👁️ Preview generado');
      this.fotoTemporal = reader.result as string;
    };
    reader.readAsDataURL(archivo);

    alert('Imagen seleccionada, subiendo al servidor...');

    // SUBIR AL BACKEND
    this.perfilService
      .actualizarFoto(this.usuario.idUsuario, archivo)
      .subscribe({
        next: (res) => {
          console.log('✅ Respuesta del backend:', res);

          if (res.success) {
            alert('Foto actualizada correctamente. Actualice la página para ver la nueva foto.');

            const timestamp = new Date().getTime(); // Para evitar cache

            this.usuario!.rutaFoto = res.data;

            this.usuario!.urlFoto = res.data.startsWith('http')
              ? `${res.data}?v=${timestamp}`
              : `${location.protocol}//${location.hostname}:8080/${res.data}?v=${timestamp}`;

            console.log('🖼️ Nueva URL de la foto:', this.usuario!.urlFoto);

            // Limpiear preview
            this.fotoTemporal = null;
          } else {
            console.error('❌ Error lógico:', res.message);
            alert('Error al actualizar la foto');
          }
        },
        error: (err) => {
          console.error('❌ Error HTTP al subir foto:', err);
          alert('Error de conexión al subir la foto');
        },
      });
  }

  editarPerfil() {
    this.router.navigate(['/admin/sistema/perfil/editar']);
  }
}
