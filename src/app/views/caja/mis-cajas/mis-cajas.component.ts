import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { CajaView } from '../../../models/dto/views/cajaView';
import { ESTADO_CAJA_BADGE_CLASS, ESTADO_CAJA_LABEL, EstadoCaja } from '../../../models/enum/estadoCaja';
import { LoggerService } from '../../../core/services/logger.service';
import { CajaService } from '../../../services/caja/caja.service';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, TableDirective, TooltipDirective } from '@coreui/angular';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { DetalleMovimientosComponent } from './detalle-movimientos/detalle-movimientos.component';
import { Caja } from '../../../models/caja';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';
@Component({
  selector: 'app-mis-movimientos',
  standalone: true,
  imports: [
    CommonModule,
    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    AppPaginationComponent,
    TableDirective,
    TooltipDirective,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
    DetalleMovimientosComponent,
    IconDirective,
    ReactiveFormsModule,
  ],
  templateUrl: './mis-cajas.component.html',
  styleUrl: './mis-cajas.component.scss',
})
export class MisCajasComponent {
  caja: Caja[] = [];
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;
  modalMovimientosView = false;

  cajaSeleccionada: Caja | null = null;
  cajaMovimiento: CajaView | null = null;
  filtroFechasForm!: FormGroup;

  @ViewChild(DetalleMovimientosComponent) modalDetalleMovimientos!: DetalleMovimientosComponent;

  // Datos de las cajas
  listaCajas: CajaView[] = [];

  // Enums / estilos
  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  // Paginacion
  paginaActual = 1;
  limite = 5;
  totalPaginas = 1;
  maxPaginasVisibles = 5;

  // Filtros
  filtroAplicado = false;

  /** Constructor */
  constructor(
    private logger: LoggerService,
    private cajaService: CajaService,
    private notify: NotificationService,
    private fb: FormBuilder,
  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    this.initFiltroFechas();
    this.cargarMisCajas();
  }

  /** Cargar datos */
  cargarMisCajas(pagina = this.paginaActual, limite = this.limite): void {
    this.loading = true;
    this.errorMessage = null;
    this.logger.info('📦 Cargando todas las cajas', { pagina, limite });

    this.cajaService.listarMisCajas(pagina, limite).subscribe({
      next: resp => {
        this.listaCajas = this.normalizarLista(resp.data ?? []);
        this.totalRegistros = resp.totalRegistros ?? 0;
        this.totalPaginas = resp.totalPaginas ?? 1;
        this.loading = false;

        this.logger.table('Cajas', this.listaCajas.map(c => ({
          ID: c.idCaja,
          Código: c.codCaja,
          Fecha: c.fechaApertura,
          Estado: c.estado,
        })));
      },
      error: err => {
        this.loading = false;
        this.errorMessage = 'Error al cargar mis cajas';
        this.logger.error('❌ Error al listar cajas', err);
      }
    });
  }

  /** Helpers */
  normalizarEstado(estado: string): EstadoCaja {
    return estado.toUpperCase() as EstadoCaja;
  }

  private normalizarLista(data: CajaView[]): CajaView[] {
    return data.map(caja => ({
      ...caja,
      estado: this.normalizarEstado(caja.estado as unknown as string)
    }));
  }

  /** Filtrar mis cajas por rango de fechas  */
  private filtrarMisCajas(filtros: {
    fechaInicio: string;
    fechaFin: string;
    pagina?: number;
    limite?: number;
  }): void {

    this.loading = true;
    this.listaCajas = [];
    this.totalRegistros = 0;
    this.totalPaginas = 1;

    this.logger.info('🔎 Filtrando mis cajas', filtros);

    this.cajaService.filtrarMisCajasPorRango(filtros).subscribe({
      next: resp => {

        // ❌ Error o respuesta no exitosa
        if (!resp.success) {
          this.notify.warning(resp.message || 'No se encontraron resultados');

          this.listaCajas = [];
          this.totalRegistros = 0;
          this.totalPaginas = 1;
          this.loading = false;
          return;
        }

        const data = resp.data ?? [];

        // ✅ Asignación de datos
        this.listaCajas = this.normalizarLista(data);

        // ✅ Metadata real del backend
        this.totalRegistros = resp.totalRegistros ?? data.length;
        this.totalPaginas = resp.totalPaginas ?? 1;

        this.loading = false;
      },
      error: err => {
        this.logger.error('❌ Error al filtrar mis cajas', err);

        this.notify.error(
          err.error?.message || 'Ocurrió un error inesperado'
        );

        this.listaCajas = [];
        this.totalRegistros = 0;
        this.totalPaginas = 1;
        this.loading = false;
      }
    });
  }

  /** Filtrar cajas por usuario y/o rango (Admin) */
  aplicarFiltroFechas(): void {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    // VALIDACIÓN ESTRICTA
    if (!fechaInicio || !fechaFin) {
      this.notify.warning('Debe seleccionar fecha de inicio y fecha fin.');
      return;
    }

    this.filtroAplicado = true;
    this.paginaActual = 1;

    this.filtrarMisCajas({
      fechaInicio,
      fechaFin,
      pagina: 1,
      limite: this.limite,
    });
  }

  /** Filtros */
  // Inicializar el filtro de fechas
  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      fechaInicio: [''],
      fechaFin: [''],
    });

    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false;
    });
  }

  /** Limpiar filtros */
  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros');
    this.filtroFechasForm.reset({
      fechaInicio: '',
      fechaFin: '',
    });
    this.paginaActual = 1;
    this.filtroAplicado = false;
    this.cargarMisCajas(1, this.limite);
  }

  /** Helpers */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.paginaActual = pagina;

    if (this.filtroAplicado) {
      const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

      this.filtrarMisCajas({
        fechaInicio: fechaInicio || undefined,
        fechaFin: fechaFin || undefined,
        pagina: this.paginaActual,
        limite: this.limite,
      });
    } else {
      this.cargarMisCajas(pagina, this.limite);
    }
  }

  visualizarMovimientos(caja: CajaView): void {
    this.logger.debug(`🔎 Detalle movimientos de caja ${caja.codCaja}`);
    this.cajaMovimiento = caja;
    this.modalMovimientosView = true; // esto activa el modal
  }

  cerrarModalMovimientos() {
    this.logger.debug('🔎 Cerrando modal de detalle de movimientos');
    this.modalMovimientosView = false;
  }


}
