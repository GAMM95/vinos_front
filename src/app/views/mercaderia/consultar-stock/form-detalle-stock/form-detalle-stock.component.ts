import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StockService } from '../../../../services/logistica/stock/stock.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { StockView } from '../../../../models/views/StockView';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { ESTADO_STOCK_BADGE_CLASS, ESTADO_STOCK_LABEL, EstadoStock } from '../../../../models/enum/estadoStock';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../../models/enum/origenVino';
@Component({
  selector: 'app-form-detalle-stock',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSpinnerComponent,
    EmptyResultsComponent,],
  templateUrl: './form-detalle-stock.component.html',
  styleUrl: './form-detalle-stock.component.scss',
})
export class FormDetalleStockComponent implements OnChanges {

  /** Inputs / Outputs */
  @Input() stock!: StockView | null;
  @Output() close = new EventEmitter<void>();

  // Estado UI
  loading = false;
  errorMessage: string | null = null;

  // Datos
  detalleStock: StockView[] = [];

  // Estado de stock
  estadoBadgeClass = ESTADO_STOCK_BADGE_CLASS;
  estadoStockLabel = ESTADO_STOCK_LABEL;

  // Origen de stock
  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  /** Constructor */
  constructor(private stockService: StockService,
    private logger: LoggerService,
    private notify: NotificationService,

  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    if (this.stock?.idSucursal) {
      this.cargarDetalle(this.stock.idSucursal);
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['stock'] && this.stock?.idSucursal) {
      this.cargarDetalle(this.stock.idSucursal);
    }
  }

  /** Cargar detalle de stock */
  cargarDetalle(idSucursal: number): void {
    this.loading = true;
    this.logger.info('📦 Cargando detalle de stock de sucursal', idSucursal);

    this.stockService.listarStockPorSucursal(idSucursal).subscribe({
      next: (data) => {
        this.loading = false;
        this.detalleStock = this.normalizeLista(data);
        this.logger.info('✅ Detalle de stock cargado correctamente', data);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Error al cargar el detalle de stock';
        this.logger.error('❌ Error al cargar el detalle de stock', err);
      }
    });
  }

  /** Cerrar modal */
  cerrarModalDetalleStock(): void {
    this.logger.debug('🔎 Cerrando modal de detalle de stock');
    this.close.emit();
  }

  // Normailizar estado
  normalizeEstado(estado: string): EstadoStock {
    const value = estado?.toUpperCase().replace(' ', '_');
    switch (value) {
      case 'DISPONIBLE':
        return EstadoStock.DISPONIBLE;
      case 'BAJO_STOCK':
        return EstadoStock.BAJO_STOCK;
      case 'AGOTADO':
        return EstadoStock.AGOTADO;
      default:
        return EstadoStock.DISPONIBLE;
    }
  }

  // Normalizar origen
  normalizeOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }

  private normalizeLista(data: StockView[]): StockView[] {
    return data.map(stock => ({
      ...stock,
      origen: this.normalizeOrigen(stock.origen as unknown as string),
      estado: this.normalizeEstado(stock.estado as unknown as string)
    }));
  }
}
