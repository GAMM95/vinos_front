import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

// CoreUI
import {
  RowComponent,
  ColComponent,
  CardComponent,
  CardBodyComponent,
  CardHeaderComponent,
  BadgeComponent,
  AvatarComponent,
} from '@coreui/angular';

import { Usuario } from '../../../models/usuario';
import { PerfilService } from '../../../services/sistema/perfil/perfil.service';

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
    AvatarComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  usuario: Usuario | null = null;
  cargando = true;

  constructor(private perfilService: PerfilService) {}

  ngOnInit(): void {
    console.log('📌 ProfileComponent INIT');

    this.perfilService.obtenerPerfil().subscribe({
      next: (u) => {
        console.log('📌 USUARIO RECIBIDO DEL SERVICIO:', u);
        this.usuario = u;
        this.cargando = false;
      },
      error: (err) => {
        console.error('❌ ERROR EN SUSCRIPCIÓN:', err);
        this.cargando = false;
      },
    });
  }

  get fotoPerfil(): string {
    return this.usuario?.rutaFoto && this.usuario.rutaFoto.trim() !== ''
      ? this.usuario.rutaFoto
      : './assets/images/avatarSinFoto.png';
  }
}
