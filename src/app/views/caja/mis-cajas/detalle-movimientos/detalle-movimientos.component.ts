import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { MovimientosView } from '../../../../models/dto/views/movimientosView';
import { TIPO_MOVIMIENTO_BADGE_CLASS, TIPO_MOVIMIENTO_LABEL, TipoMovimiento } from '../../../../models/enum/tipoMovimiento';
import { METODO_PAGO_BADGE_CLASS, METODO_PAGO_LABEL, MetodoPago } from '../../../../models/enum/metodoPago';
import { CardBodyComponent, CardComponent, CardFooterComponent, CardHeaderComponent, TableDirective } from '@coreui/angular';
import { Caja } from '../../../../models/caja';
import { MovimientosService } from '../../../../services/movimientos/movimientos.service';
import { CajaView } from '../../../../models/dto/views/cajaView';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
@Component({
  standalone: true,
  selector: 'app-detalle-movimientos',
  imports: [CommonModule, LoadingSpinnerComponent, TableDirective, EmptyResultsComponent,
    CardComponent, CardBodyComponent,
  ],
  templateUrl: './detalle-movimientos.component.html',
  styleUrl: './detalle-movimientos.component.scss',
})
export class DetalleMovimientosComponent implements OnChanges {

  // Evento para cerrar modal
  @Input() caja!: CajaView;
  @Output() close = new EventEmitter<void>();

  loading = false;
  detalleMovimientos: MovimientosView[] = [];

  tipoMovimientoLabel = TIPO_MOVIMIENTO_LABEL;
  tipoMovimientoBadgeClass = TIPO_MOVIMIENTO_BADGE_CLASS;

  metodoPagoLabel = METODO_PAGO_LABEL;
  metodoPagoBadgeClass = METODO_PAGO_BADGE_CLASS;

  // Constructor
  constructor(private logger: LoggerService, private movimientoService: MovimientosService) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['caja'] && this.caja) {
      this.logger.info(`📦 Cargando movimientos de la caja ${this.caja.codCaja}`);
      this.cargarMovimientos();
    }
  }

  /** Cargar movimientos */
  private cargarMovimientos() {
    this.loading = true;
    this.detalleMovimientos = [];

    this.movimientoService.filtrarMovimientosPorCaja(this.caja.idCaja).subscribe({
      next: (res) => {
        this.detalleMovimientos = res; // puede ser [] si no hay resultados
        this.loading = false;
      },
      error: (err) => {
        this.logger.error(`Error al cargar movimientos de la caja ${this.caja.codCaja}`, err);
        this.detalleMovimientos = [];
        this.loading = false;
      }
    });
  }

  /** Cerrar modal de detalle de movimientos */
  cerrarModalMovimientos() {
    this.logger.debug('Cerrando modal de detalle de movimientos...');
    this.close.emit();
  }

  trackByMovimiento(index: number, movimiento: MovimientosView): number {
    return movimiento.idMovimiento;
  }


  /** Helpers */
  normalizarMetodoPago(metodo: string): MetodoPago {
    return metodo.toUpperCase() as MetodoPago;
  }

  normalizarTipoMovimiento(tipo: string): TipoMovimiento {
    return tipo.toUpperCase() as TipoMovimiento;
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

