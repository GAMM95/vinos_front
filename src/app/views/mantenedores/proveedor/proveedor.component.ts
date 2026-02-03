import { Component, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { ProveedorService } from '../../../services/mantenedores/proveedor/proveedor.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import {
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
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
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { ProveedorFormComponent } from './proveedor-form/proveedor-form.component';
import { CatalogoFormComponent } from './catalogo-form/catalogo-form.component';
import { CatalogoListComponent } from './catalogo-list/catalogo-list.component';
import { Proveedor, EstadoProveedor } from '../../../models/proveedor';
import { LoggerService } from '../../../core/services/logger.service';
import { CatalogoService } from '../../../services/mantenedores/catalogo/catalogo.service';
import { NotificationService } from '../../../core/services/notification/notification.service';

@Component({
  selector: 'app-proveedor',
  standalone: true,
  templateUrl: './proveedor.component.html',
  styleUrls: ['./proveedor.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    IconDirective,
    AccordionComponent,
    AccordionItemComponent,
    TemplateIdDirective,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ModalToggleDirective,
    ButtonDirective,
    TooltipDirective,
    DataStatePanelComponent,
    ProveedorFormComponent,
    CatalogoFormComponent,
    CatalogoListComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
})
export class ProveedorComponent {
  proveedores: Proveedor[] = [];
  loading = true;
  errorMessage: string | null = null;
  loadingSwitch: number | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';

  proveedorSeleccionado: Proveedor | null = null;
  proveedorCatalogo: Proveedor | null = null;

  modalVisible = false;
  modalCatalogo = false;
  modalCatalogoView = false;

  @ViewChild('formProveedorComponent')
  formProveedorComponent!: ProveedorFormComponent;
  @ViewChild('formCatalogoComponent')
  formCatalogoComponent!: CatalogoFormComponent;
  @ViewChild(CatalogoListComponent)
  catalogoListComponent!: CatalogoListComponent;

  constructor(
    private proveedorService: ProveedorService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarProveedores();
  }

  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) this.cargarProveedores();
        else this.filtrarProveedores(termino);
      });
  }

  // Listado de proveedores
  cargarProveedores(): void {
    this.loading = true;
    this.proveedorService.listarProveedores().subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        this.logger.info(`✅ Se cargaron ${data.length} proveedores`);
      },
      error: (err) => {
        this.proveedores = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de los proveedores registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        this.notify.error(
          'No fue posible cargar los proveedores. Intenta nuevamente más tarde.',
        );
        this.logger.error('❌ Error al cargar proveedores', err);
      },
    });
  }

  // Filtrado de proveedores
  private filtrarProveedores(termino: string) {
    this.loading = true;
    this.logger.info(`🔎 Filtrando proveedores por: "${termino}"`);
    this.proveedorService.filtrarProveedor(termino).subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        this.logger.info(
          `✅ Resultados encontrados: ${this.proveedores.length}`,
        );
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error al filtrar categorías', err);
      },
    });
  }

  // Cambiar estado del proveedor
  onToggleEstado(prov: Proveedor) {
    if (!prov.idProveedor) return;

    if (prov.estado !== 'ACTIVO' && prov.estado !== 'INACTIVO') {
      alert(`No se puede cambiar el estado "${prov.estado}" desde aquí.`);
      return;
    }

    this.loadingSwitch = prov.idProveedor;
    const nuevoEstado: EstadoProveedor =
      prov.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    this.logger.info(
      `🔄 Cambiando estado de categoría (ID: ${prov.idProveedor}) → ${nuevoEstado}`,
    );
    this.proveedorService
      .cambiarEstado(prov.idProveedor, nuevoEstado === 'ACTIVO')
      .subscribe({
        next: (res) => {
          this.logger.info(`🔄 [Estado] ${res.message}`);
          if (res.success) {
            prov.estado = nuevoEstado;
            this.notify.success(res.message);
            this.loadingSwitch = null;
          } else {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al cambiar estado');
          }
        },
        error: (err) => {
          this.loadingSwitch = null;
          this.logger.error(
            `❌ Error al cambiar estado (ID: ${prov.idProveedor})`,
            err,
          );
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
  }

  /** Formulario Proveedor */
  mostrarFormularioProveedor(prov?: Proveedor) {
    this.logger.debug('Abriendo formulario de proveedor');
    this.proveedorSeleccionado = prov || null;
    this.modo = prov ? 'editar' : 'crear';
    this.modalVisible = true;
  }

  cerrarFormularioProveedor() {
    this.logger.debug('Cerrando formulario de proveedor');
    this.modalVisible = false;
    this.proveedorSeleccionado = null;
  }

  /** Formulario Catálogo */
  mostrarFormularioCatalogo(prov: Proveedor) {
    this.logger.debug('Abriendo formulario de catálogo...');
    this.proveedorCatalogo = prov;

    // Validar que el proveedor tenga id antes de cargar catálogos
    if (prov.idProveedor != null) {
      if (this.formCatalogoComponent) {
        // Asignar el proveedor al componente hijo
        this.formCatalogoComponent.proveedor = prov;

        // 🔄 Cargar catálogos paginados desde el componente hijo (1ra página)
        this.formCatalogoComponent.cargarCatalogosProveedor(
          prov.idProveedor,
          1,
        );
      }
    } else {
      this.logger.warn(
        '⚠️ El proveedor no tiene id, no se pueden cargar catálogos',
        prov,
      );
    }

    // Abrir modal después de configurar proveedor
    this.modalCatalogo = true;
  }

  cerrarFormularioCatalogo() {
    this.logger.debug('Cerrando formulario de registro de catálogo');
    this.modalCatalogo = false;
  }

  visualizarCatalogo(prov: Proveedor) {
    this.logger.debug(
      'Abriendo formulario de visualización de catálogo...',
      prov,
    );
    this.proveedorCatalogo = prov;
    this.modalCatalogoView = true;
  }

  cerrarFormularioCatalogoView() {
    this.logger.debug('Cerrando formulario de visualización de catálogo...');
    this.modalCatalogoView = false;
  }

  refrescarCatalogoView() {
    this.logger.debug('🔄 Refrescando catálogo automáticamente...');
    if (this.catalogoListComponent) {
      this.catalogoListComponent['cargarCatalogos']();
    }
  }
}
