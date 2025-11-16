import { Component, OnInit, AfterViewInit } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { UsuarioService } from '../../../services/sistema/usuario/usuario.service';
import { Usuario } from '../../../models/usuario';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { InfoPanelComponent } from './../../../shared/components/info-panel/info-panel.component';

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
} from '@coreui/angular';

@Component({
  selector: 'app-usuario',
  standalone: true,
  templateUrl: './usuario.component.html',
  styleUrls: ['./usuario.component.scss'],
  imports: [
    CommonModule,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    NgOptimizedImage,
    BadgeComponent,
    ButtonDirective,
    TableDirective,
    FormFloatingDirective,
    FormControlDirective,
    FormLabelDirective,
    ReactiveFormsModule,
    TooltipDirective,
    FormsModule,
    InfoPanelComponent,
  ],
})
export class UsuarioComponent implements OnInit, AfterViewInit {
  usuarios: Usuario[] = [];
  loading = true;

  searchControl: FormControl = new FormControl('');

  constructor(private usuarioService: UsuarioService) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarUsuarios();
  }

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

  cargarUsuarios(): void {
    this.loading = true;

    console.info('🔄 Cargando usuarios...');
    this.usuarioService.listarUsuarios().subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loading = false;

        console.log(`✅ Se cargaron ${data.length} usuarios`);
      },
      error: (err) => {
        this.usuarios = [];
        this.loading = false;

        console.error('❌ Error al cargar usuarios', err);
        alert('Error al cargar la lista de usuarios.');
      },
    });
  }

  activar(usuarioId: number) {
    console.info(`🔧 Activando usuario ID: ${usuarioId}`);

    this.usuarioService.activarUsuario(usuarioId).subscribe({
      next: (res) => {
        if (!res) return;
        console.log(`✅ [UsuarioComponent] ${res.message}`);
        alert(res.message); 
        if (res.success) this.cargarUsuarios();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al activar usuario';
        console.error(`❌ Error al activar usuario ${usuarioId}`, err);
        alert(mensaje); 
      },
    });
  }

  inactivar(usuarioId: number) {
    console.info(`🔧 Inactivando usuario ID: ${usuarioId}`);

    this.usuarioService.inactivarUsuario(usuarioId).subscribe({
      next: (res) => {
        if (!res) return;
        console.log(`✅ [UsuarioComponent] ${res.message}`);
        alert(res.message); 
        if (res.success) this.cargarUsuarios();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al inactivar usuario';
        console.error(`❌ Error al inactivar usuario ${usuarioId}`, err);
        alert(mensaje); 
      },
    });
  }

  filtrarUsuarios(termino: string) {
    this.loading = true;

    console.info(`🔎 Filtrando usuarios por: ${termino}`);
    this.usuarioService.filtrarUsuarios(termino).subscribe({
      next: (data) => {
        this.usuarios = data;
        this.loading = false;
        console.log(
          `✅ Se encontraron ${data.length} usuarios con "${termino}"`
        );
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Error al filtrar usuarios', err);
        alert('Error al filtrar usuarios');
      },
    });
  }
}
