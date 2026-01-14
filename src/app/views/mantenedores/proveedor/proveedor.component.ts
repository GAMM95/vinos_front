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

import { IconDirective } from '@coreui/icons-angular';

import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { ProveedorFormComponent } from './proveedor-form/proveedor-form.component';
import { CatalogoFormComponent } from './catalogo-form/catalogo-form.component';
import { Proveedor, EstadoProveedor } from '../../../models/proveedor';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-proveedor',
  standalone: true,
  templateUrl: './proveedor.component.html',
  styleUrls: ['./proveedor.component.scss'],
  imports: [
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

  // Estados para el formulario de edición
  proveedorSeleccionado: Proveedor | null = null;
  proveedorCatalogo: Proveedor | null = null;
  modalVisible = false;
  modalCatalogo = false;

  // Modal
  @ViewChild('modalProveedor') modalProveedor!: ModalComponent;

  // Constructor
  constructor(
    private proveedorService: ProveedorService,
    private logger: LoggerService
  ) {}

  // Inicializar componente
  ngOnInit(): void {
    this.setupSearch();
  }

  // Inicializar componente
  ngAfterViewInit(): void {
    this.cargarProveedores();
  }

  // Configuracion de busqueda
  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((termino: string) => {
        if (!termino) {
          this.cargarProveedores();
        } else {
          this.filtrarProveedores(termino);
        }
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
        console.log(`✅ Se cargaron ${data.length} proveedores`);
      },
      error: (err) => {
        this.proveedores = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de los proveedores registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        alert('Error al cargar proveedores.');
        console.error('❌ Error al cargar proveedores', err);
      },
    });
  }

  // Filtrado de proveedores
  private filtrarProveedores(termino: string) {
    this.loading = true;
    console.info(`🔎 Filtrando proveedores por: "${termino}"`);
    this.proveedorService.filtrarProveedor(termino).subscribe({
      next: (data: Proveedor[]) => {
        this.proveedores = data.map((p) => ({
          ...p,
          estado: p.estado?.toUpperCase() === 'ACTIVO' ? 'ACTIVO' : 'INACTIVO',
        }));
        this.loading = false;
        console.log(`✅ Resultados encontrados: ${this.proveedores.length}`);
      },
      error: (err) => {
        this.loading = false;
        console.error('❌ Error al filtrar categorías', err);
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
    console.info(
      `🔄 Cambiando estado de categoría (ID: ${prov.idProveedor}) → ${nuevoEstado}`
    );
    this.proveedorService
      .cambiarEstado(prov.idProveedor, nuevoEstado === 'ACTIVO')
      .subscribe({
        next: (res) => {
          console.log(`🔄 [Estado] ${res.message}`);
          alert(res.message);
          if (res.success) prov.estado = nuevoEstado;
          this.loadingSwitch = null;
        },
        error: (err) => {
          this.loadingSwitch = null;
          console.error(
            `❌ Error al cambiar estado (ID: ${prov.idProveedor})`,
            err
          );
          alert('Error al cambiar estado.');
        },
      });
  }

  /** Abrir formulario de proveedor */
  mostrarFormularioProveedor(prov?: Proveedor) {
    console.log('Abriendo formulario de proveedor...');
    this.proveedorSeleccionado = prov || null;
    this.modo = prov ? 'editar' : 'crear';
    this.modalVisible = true;
  }

  /** Cerrar formulario de proveedor */
  cerrarFormularioProveedor() {
    console.log('Cerrando formulario de proveedor...');
    this.modalVisible = false;
    this.proveedorSeleccionado = null;
  }

  /** Abrir formulario de registro de catálogo */
  registrarCatalogo(prov: Proveedor) {
    console.log('Abriendo formulario de registro de catálogo...', prov);
    this.proveedorCatalogo = prov || null;
    this.modalCatalogo = true;
  }

  /** Cerrar formulario de registro de catálogo */
  cerrarFormularioCatalogo() {
    console.log('Cerrando formulario de registro de catálogo...');
    this.modalCatalogo = false;
  }

  /** Visualizar catálogo */
  visualizarCatalogo() {
    console.log('Abriendo formulario de visualización de catálogo...');
  }
}
