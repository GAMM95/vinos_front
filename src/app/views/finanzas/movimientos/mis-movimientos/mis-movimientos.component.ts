import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CardBodyComponent, CardComponent, CardHeaderComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { AppPaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { MovimientosService } from '../../../../services/movimientos/movimientos.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { MovimientosView } from '../../../../models/dto/views/movimientosView';
import { TIPO_MOVIMIENTO_BADGE_CLASS, TIPO_MOVIMIENTO_LABEL, TipoMovimiento } from '../../../../models/enum/tipoMovimiento';
import { METODO_PAGO_BADGE_CLASS, METODO_PAGO_LABEL, MetodoPago } from '../../../../models/enum/metodoPago';
@Component({
  selector: 'app-mis-movimientos',
  standalone: true,
  imports: [
    CommonModule,
    IconDirective,
    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    TableDirective,
    AppPaginationComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    TooltipDirective,
    ReactiveFormsModule,
  ],
  templateUrl: './mis-movimientos.component.html',
  styleUrl: './mis-movimientos.component.scss',
})
export class MisMovimientosComponent implements OnInit {
  // Datos cargados
  totalRegistros = 0;
  loading = false;
  errorMessage: string | null = null;

  // Datos
  movimientos: MovimientosView[] = [];

  // Enums / estilos
  tipoMovimientoLabel = TIPO_MOVIMIENTO_LABEL;
  tipoMovimientoBadgeClass = TIPO_MOVIMIENTO_BADGE_CLASS;
  metodoPagoLabel = METODO_PAGO_LABEL;
  metodoPagoBadgeClass = METODO_PAGO_BADGE_CLASS;

  // Filtros
  filtroAplicado = false;
  filtroFechasForm!: FormGroup;

  // Paginacion
  paginaActual = 1;
  limite = 10;
  totalPaginas = 1;
  maxPaginasVisibles = 5;

  /** Constructor */
  constructor(
    private movimientoService: MovimientosService,
    private logger: LoggerService,
    private notify: NotificationService,
    private fb: FormBuilder,
  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    this.filtroFechasForm = this.fb.group({
      idUsuario: [null],
      fechaInicio: [null],
      fechaFin: [null],
    });

    // Detectar cambios en los inputs del formulario
    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.onFiltroChange();
    });

    this.cargarMisMovimientos(this.paginaActual, this.limite);
  }

  /** Cargar mis movimientos */
  cargarMisMovimientos(pagina = 1, limite = 10): void {
    this.loading = true;
    this.errorMessage = null;

    this.movimientoService.listarMisMovimientos(pagina, limite).subscribe({
      next: data => {
        this.movimientos = data.map(m => ({
          ...m,
          tipo: this.normalizerTipoMovimiento(m.tipo as string),
          metodoPago: this.normalizerMetodoPago(m.metodoPago as string),
        }));
        this.totalRegistros = data.length;
        this.loading = false;
      },
      error: err => {
        this.logger.error('Error al cargar movimientos', err);
        this.notify.error('No se pudieron cargar los movimientos');
        this.loading = false;
      }
    });
  }

  /** Filtrar movimientos */
  filtrarMovimientos(): void {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    // Validación
    if (!fechaInicio || !fechaFin) {
      this.notify.warning('Debe ingresar fecha de inicio y fecha de fin para filtrar');
      return;
    }

    this.movimientos = [];
    this.loading = true;
    this.filtroAplicado = true;
    this.paginaActual = 1;

    this.movimientoService
      .filtrarMisMovimientosPorRango(fechaInicio, fechaFin, this.paginaActual, this.limite)
      .subscribe({
        next: resp => {
          const data = Array.isArray(resp.data) ? resp.data : [];

          if (!resp.success) {
            this.notify.warning(resp.message);
            this.totalRegistros = 0;
            this.totalPaginas = 1;
          } else if (data.length === 0) {
            this.notify.info('No se encontraron movimientos con los filtros aplicados');
            this.totalRegistros = 0;
            this.totalPaginas = 1;
          } else {
            this.movimientos = data.map(m => ({
              ...m,
              tipo: this.normalizerTipoMovimiento(m.tipo as string),
              metodoPago: this.normalizerMetodoPago(m.metodoPago as string),
            }));
            this.totalRegistros = resp.totalRegistros ?? data.length;
            this.totalPaginas = resp.totalPaginas ?? 1;

          }

          this.loading = false;
        },
        error: err => {
          this.logger.error('Error al filtrar movimientos', err);
          this.notify.error('Ocurrió un error inesperado al filtrar movimientos');
          this.loading = false;
        }
      });
  }
  
  /** Limpiar filtros */
  limpiarFiltros() {
    this.logger.debug('🧹 Limpiando filtros');
    this.filtroFechasForm.reset();
    this.filtroAplicado = false;
    this.paginaActual = 1;
    this.cargarMisMovimientos(this.paginaActual, this.limite);
  }

  /** Verificar cualquier cambio en los filtros */
  onFiltroChange(): void {
    this.filtroAplicado = false;
  }

  /** Helpers */
  normalizerTipoMovimiento(tipo: string): TipoMovimiento {
    return tipo.toUpperCase() as TipoMovimiento;
  }

  normalizerMetodoPago(metodo: string): MetodoPago {
    return metodo.toUpperCase() as MetodoPago;
  }

  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaActual = pagina;
    this.cargarMisMovimientos(pagina, this.limite);
  }

  /** Colorear monto segun tipo de movimiento */
  getMontoClass(tipo: TipoMovimiento): string {
    return tipo === TipoMovimiento.INGRESO
      ? 'text-success'
      : 'text-danger';
  }

  /** Mostrar - cuando es egreso */
  getMontoDisplay(movimiento: MovimientosView): number {
    return movimiento.tipo === TipoMovimiento.EGRESO
      ? - movimiento.monto
      : movimiento.monto;
  }

  getMontoIcon(tipo: TipoMovimiento): string {
    return tipo === TipoMovimiento.INGRESO
      ? 'assets/icons/trend-up.svg'
      : 'assets/icons/trend-down.svg';
  }
}
