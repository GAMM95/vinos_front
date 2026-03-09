import { Component, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CategoriaService } from '../../../services/mantenedores/categoria/categoria.service';
import { IconDirective } from '@coreui/icons-angular';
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

import { CategoriaFormComponent } from './categoria-form/categoria-form.component';
import { Categoria, EstadoCategoria } from '../../../models/categoria';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';

@Component({
  selector: 'app-categoria',
  standalone: true,
  templateUrl: './categoria.component.html',
  styleUrls: ['./categoria.component.scss'],
  imports: [
    IconDirective,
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
    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
})
export class CategoriaComponent {
  categorias: Categoria[] = [];
  loading = true;
  loadingSwitch: number | null = null;
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');

  modo: 'crear' | 'editar' = 'crear';
  categoriaSeleccionada: any | null = null;
  modalVisible = false;

  @ViewChild('modalCategoria') modalCategoria!: ModalComponent;

  constructor(
    private categoriaService: CategoriaService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) { }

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

  /** Listado de categorías */
  cargarCategorias(): void {
    this.loading = true;
    this.categoriaService.listarCategorias().subscribe({
      next: (data: Categoria[]) => {
        this.categorias = data.map((c) => ({
          ...c,
          estado: c.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        this.logger.debug(`✅ Se cargaron ${data.length} categorías`);
      },
      error: (err) => {
        this.categorias = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de las categorías en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        this.notify.error('Error al cargar categorías.');
        this.logger.error('❌ Error al cargar categorías', err);
      },
    });
  }

  /** Filtrado de categorías */
  filtrarCategorias(termino: string) {
    this.loading = true;
    this.logger.info(`🔎 Filtrando categorías por: "${termino}"`);
    this.categoriaService.listarCategorias().subscribe({
      next: (data: Categoria[]) => {
        this.categorias = data.filter((c: any) =>
          c.nombre?.toLowerCase().includes(termino.toLowerCase()),
        );
        this.loading = false;
        this.logger.debug(
          `✅ Resultados encontrados: ${this.categorias.length}`,
        );
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error al filtrar categorías', err);
        this.notify.error('Error al filtrar categorías.');
      },
    });
  }

  /** Cambiar estado de la categoría */
  onToggleEstado(cat: any) {
    if (!cat.idCategoria) return;

    if (cat.estado !== 'ACTIVO' && cat.estado !== 'INACTIVO') {
      alert(`No se puede cambiar el estado "${cat.estado}" desde aquí.`);
      return;
    }

    this.loadingSwitch = cat.idCategoria;
    const nuevoEstado: EstadoCategoria =
      cat.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    this.logger.info(
      `🔄 Cambiando estado de categoría (ID: ${cat.idCategoria}) → ${nuevoEstado}`,
    );

    this.categoriaService
      .cambiarEstado(cat.idCategoria, nuevoEstado === 'ACTIVO')
      .subscribe({
        next: (res) => {
          this.logger.debug(`🔄 [Estado] ${res.message}`);
          if (res.success) cat.estado = nuevoEstado;
          this.notify.success(res.message);
          this.loadingSwitch = null;
        },
        error: (err) => {
          this.loadingSwitch = null;
          this.logger.error(
            `❌ Error al cambiar estado (ID: ${cat.idCategoria})`,
            err,
          );
          this.notify.error('Error al cambiar el estado.');
        },
      });
  }

  /** Abrir formulario de categoria */
  mostrarFormularioCategoria(cat?: Categoria) {
    this.logger.debug('Abriendo formulario de categoria...');
    this.categoriaSeleccionada = cat || null;
    this.modo = cat ? 'editar' : 'crear';
    this.modalVisible = true;
  }

  /** Cerrar formulario de categoria */
  cerrarFormularioCategoria() {
    this.logger.debug('Cerrando formulario de categoria...');
    this.modalVisible = false;
    this.categoriaSeleccionada = null;
  }
}
