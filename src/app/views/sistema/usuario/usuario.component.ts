import { Component, OnInit, AfterViewInit } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule, NgOptimizedImage } from '@angular/common';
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
} from '@coreui/angular';
import { UsuarioFormComponent } from './usuario-form/usuario-form.component';
import { UsuarioView } from '../../../models/views/usuarioView';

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
    DataStatePanelComponent,

    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalModule,
    UsuarioFormComponent,
  ],
})
export class UsuarioComponent implements OnInit, AfterViewInit {
  usuarios: Usuario[] = [];
  usuariosView: UsuarioView[] = [];
  loading = true;
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');

  // Variables para el formulario de edición
  usuarioAEditar: Usuario | null = null;
  modalVisible = false;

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

  /** Listar usuarios */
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
        this.errorMessage =
          'No fue posible cargar la información de las usuarios vendedores registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        console.error('❌ Error al cargar usuarios', err);
        alert('Error al cargar la lista de usuarios.');
      },
    });
  }

  /** Dar de alta a usuario */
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

  /** Dar de baja a usuario */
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

  /** Filtrar usuarios */
  private filtrarUsuarios(termino: string) {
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

  /** Abrir formulario de edición de usuario */
  mostrarFormularioEdicionUsuario(usuario: Usuario) {
    console.log('Abriendo formulario de edición de usuario...');
    console.log(usuario);
    this.usuarioAEditar = { ...usuario };
    this.modalVisible = true;
  }

  /** Cerrar formulario de edición de usuario */
  cerrarFormularioEdicionUsuario() {
    console.log('Cerrando formulario de edición de usuario...');
    this.modalVisible = false;
    this.usuarioAEditar = null;
  }
}
