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
  usuario: Usuario | null = null;
  cargando = true;
  fotoTemporal: string | null = null;

  constructor(private perfilService: PerfilService, private router: Router) {}

  ngOnInit(): void {
    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        this.usuario = u;
        this.cargando = false;
      },
      error: () => {
        this.cargando = false;
      },
    });
  }

  get fotoPerfil(): string {
    if (this.fotoTemporal) {
      console.log('Usando foto temporal');
      return this.fotoTemporal;
    }

    if (this.usuario?.rutaFoto?.trim()) {
  console.log('Ruta de la foto desde el backend:', this.usuario.rutaFoto);
  return this.usuario.rutaFoto;  // YA VINE COMPLETA, NO CONSTRUIR NADA
}

    console.log('Usando imagen por defecto');
    return './assets/images/avatarSinFoto.png';
  }

  cambiarFoto(event: any) {
    const archivo = event.target.files[0];
    if (!archivo) return;

    const reader = new FileReader();
    reader.onload = () => {
      this.fotoTemporal = reader.result as string;
    };
    reader.readAsDataURL(archivo);

    // Subir al backend
    this.perfilService.actualizarFoto(archivo).subscribe((res) => {
      if (res.success && this.usuario) {
        this.usuario.rutaFoto = res.data;
        this.fotoTemporal = null;
      }
    });
  }

  editarPerfil() {
    this.router.navigate(['/admin/sistema/perfil/editar']);
  }
}
