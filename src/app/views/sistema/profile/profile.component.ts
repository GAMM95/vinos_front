import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';

// CoreUI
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

  // Foto actualizada localmente antes de enviarla al backend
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
    // 1. Si hay una foto seleccionada localmente, úsala
    if (this.fotoTemporal) return this.fotoTemporal;

    // 2. Si usuario tiene rutaFoto válida
    if (this.usuario?.rutaFoto?.trim()) return this.usuario.rutaFoto;

    // 3. Imagen por defecto
    return './assets/images/avatarSinFoto.png';
  }

  editarPerfil() {
    this.router.navigate(['/admin/sistema/perfil/editar']);
  }

  cambiarFoto(event: any) {
    const archivo = event.target.files[0];
    if (!archivo) return;

    const reader = new FileReader();

    reader.onload = () => {
      this.fotoTemporal = reader.result as string;

      // Aquí ya puedes llamar al backend si deseas:
      // this.perfilService.actualizarFoto(archivo).subscribe(...)
    };

    reader.readAsDataURL(archivo);
  }
}
