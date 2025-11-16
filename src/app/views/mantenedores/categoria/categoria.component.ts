import { Component, ViewChild } from '@angular/core';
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
  ButtonDirective,
  TooltipDirective,
} from '@coreui/angular';
import { CommonModule, NgOptimizedImage } from '@angular/common';
import { CategoriaFormComponent } from './categoria-form/categoria-form.component';
import { InfoPanelComponent } from './../../../shared/components/info-panel/info-panel.component';
@Component({
  selector: 'app-categoria',
  standalone: true,
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.scss'],
  imports: [
    CommonModule,
    NgOptimizedImage,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ReactiveFormsModule,
    FormsModule,
    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalToggleDirective,
    ButtonDirective,
    TooltipDirective,
    CategoriaFormComponent,
    InfoPanelComponent,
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

  modalVisible = false;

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

    this.categoriaService.listarCategorias().subscribe({
      next: (data) => {
        this.categorias = data;
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} categorías`);
      },
      error: (err) => {
        this.categorias = [];
        this.loading = false;
        alert('Error al cargar categorías.');
        console.error('❌ Error al cargar categorías', err);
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
      next: (res) => {
        console.log(`🔄 [Estado] ${res.message}`);
        alert(res.message);

        if (res.success) {
          cat.estado = nuevoEstado;
        }

        this.loadingSwitch = null;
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
      this.modo = 'editar';
      this.categoriaSeleccionada = cat;
      this.formCategoria.patchValue({
        nombre: cat.nombre,
        descripcion: cat.descripcion,
      });
    } else {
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
        next: (res) => {
          console.log(`📥 [Crear] ${res.message}`);
          alert(res.message);
          if (res.success) {
            this.modalVisible = false;
            this.cargarCategorias();
          }
        },
      });
    } else if (this.categoriaSeleccionada) {
      this.categoriaService
        .actualizarCategoria(this.categoriaSeleccionada.idCategoria, data)
        .subscribe({
          next: (res) => {
            console.log(`✏️ [Editar] ${res.message}`);
            alert(res.message);
            if (res.success) {
              this.modalVisible = false;
              this.cargarCategorias();
            }
          },
        });
    }
  }
}
