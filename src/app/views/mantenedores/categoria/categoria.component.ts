import { Component, ViewChild } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  FormsModule,
} from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CategoriaService } from '../../../services/mantenedores/categoria/categoria.service';

import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalToggleDirective,
} from '@coreui/angular';
import { CategoriaFormComponent } from './categoria-form/categoria-form.component';

@Component({
  selector: 'app-categoria',
  standalone: true,
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.scss'],
  imports: [
    CommonModule,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    FormsModule,
    NgOptimizedImage,
    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalToggleDirective,
    CategoriaFormComponent,
  ],
})
export class CategoriaComponent {
  categorias: any[] = [];
  loading = true;

  loadingSwitch: number | null = null;
  searchControl: FormControl = new FormControl('');
  formCategoria: FormGroup = new FormGroup({
    nombre: new FormControl(''),
    descripcion: new FormControl(''),
  });

  modo: 'crear' | 'editar' = 'crear';
  categoriaSeleccionada: any | null = null;
  modalVisible = false; // ✅ controla la visibilidad del modal

  @ViewChild('modalCategoria') modalCategoria!: ModalComponent;

  constructor(private categoriaService: CategoriaService) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarCategorias();
  }

  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) {
          this.cargarCategorias();
        } else {
          this.filtrarCategorias(termino);
        }
      });
  }

  cargarCategorias(): void {
    this.loading = true;

    console.info('🔄 Cargando categorías...');

    this.categoriaService.listarCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
        this.loading = false;

        console.log(`✅ Se cargaron ${data.length} categorías`);
      },
      error: (err) => {
        this.categorias = [];
        this.loading = false;

        console.error('❌ Error al cargar categorías', err);
        alert('Error al cargar categorías.');
      },
    });
  }

  filtrarCategorias(termino: string) {
    this.loading = true;

    console.info(`🔎 Filtrando categorías por: "${termino}"`);

    this.categoriaService.listarCategorias().subscribe({
      next: (data) => {
        this.categorias = data.filter((c: any) =>
          c.nombre?.toLowerCase().includes(termino.toLowerCase())
        );
        this.loading = false;

        console.log(`✅ Resultados encontrados: ${this.categorias.length}`);
      },
      error: (err) => {
        this.loading = false;

        console.error('❌ Error al filtrar categorías', err);
        alert('Error al filtrar categorías.');
      },
    });
  }

  onToggleEstado(cat: any) {
    this.loadingSwitch = cat.idCategoria;

    const nuevoEstado = cat.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';

    console.info(
      `🔄 Cambiando estado de categoría (ID: ${cat.idCategoria}) → ${nuevoEstado}`
    );

    this.categoriaService.cambiarEstado(cat.idCategoria).subscribe({
      next: () => {
        cat.estado = nuevoEstado;
        this.loadingSwitch = null;

        console.log(
          `✅ Estado actualizado correctamente (ID: ${cat.idCategoria}) → ${nuevoEstado}`
        );

        // Mensaje simple
        if (nuevoEstado === 'ACTIVO') {
          alert('Categoría activada correctamente');
        } else {
          alert('Categoría inactivada correctamente');
        }
      },
      error: (err) => {
        this.loadingSwitch = null;

        console.error(
          `❌ Error al cambiar estado (ID: ${cat.idCategoria})`,
          err
        );
        alert('Error al cambiar el estado.');
      },
    });
  }

  abrirFormulario(cat?: any) {
    if (cat) {
      // modo edición
      this.modo = 'editar';
      this.categoriaSeleccionada = cat;
      this.formCategoria.patchValue({
        nombre: cat.nombre,
        descripcion: cat.descripcion,
      });
    } else {
      // modo creación
      this.modo = 'crear';
      this.categoriaSeleccionada = null;
      this.formCategoria.reset();
    }

    this.modalVisible = true;
  }

  guardar() {
    if (this.formCategoria.invalid) return;

    const data = this.formCategoria.value;

    if (this.modo === 'crear') {
      this.categoriaService.registrarCategoria(data).subscribe({
        next: () => {
          this.modalVisible = false; // ✅ cierra el modal
          this.cargarCategorias();
        },
      });
    } else if (this.categoriaSeleccionada) {
      this.categoriaService
        .actualizarCategoria(this.categoriaSeleccionada.idCategoria, data)
        .subscribe({
          next: () => {
            this.modalVisible = false; // ✅ cierra el modal
            this.cargarCategorias();
          },
        });
    }
  }
}
