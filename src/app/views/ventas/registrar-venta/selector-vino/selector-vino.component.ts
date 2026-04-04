import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { StockService } from '../../../../services/logistica/stock/stock.service';
import { StockView } from '../../../../models/dto/views/StockView';
import { CardBodyComponent, CardComponent, FormCheckComponent, TableDirective } from '@coreui/angular';
import { ESTADO_STOCK_BADGE_CLASS, ESTADO_STOCK_LABEL, EstadoStock } from '../../../../models/enum/estadoStock';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../../models/enum/origenVino';
import { FormsModule } from '@angular/forms';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';

@Component({
  selector: 'app-selector-vino',
  standalone: true,
  imports: [CommonModule, TableDirective, FormCheckComponent, FormsModule, CardComponent, CardBodyComponent, EmptyResultsComponent],
  templateUrl: './selector-vino.component.html',
  styleUrl: './selector-vino.component.scss'
})
export class SelectorVinoComponent implements OnInit {

  // Data
  vinos: StockView[] = [];

  // fila seleccionada
  vinoSeleccionado?: StockView;

  // evento hacia el componente padre
  @Output() vinoSeleccionadoEvent = new EventEmitter<StockView>();

  /* Badges */
  estadoBadgeClass = ESTADO_STOCK_BADGE_CLASS;
  estadoStockLabel = ESTADO_STOCK_LABEL;

  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  /* Constructor */
  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private stockService: StockService
  ) { }

  /* Estado de la UI */
  ngOnInit(): void {
    this.cargarStockVentas();
  }

  /** Cargar stock de ventas */
  cargarStockVentas() {
    this.stockService.listarStockVenta().subscribe({
      next: (data: StockView[]) => {
        this.logger.info('Stock de ventas cargado', data);
        this.vinos = data;
      },
      error: err => {
        this.logger.error('Error al cargar stock', err);
        this.notify.error('No se pudo cargar el stock');
      }
    });
  }

  /** Seleccionar fila */
  seleccionarFila(vino: StockView) {
    this.logger.debug('Seleccionando fila', vino);
    this.vinoSeleccionado = vino;
  }

  /** Confirmar selección */
  confirmarSeleccion() {
    if (!this.vinoSeleccionado) {
      this.notify.warning('Seleccione una fila.');
      return;
    }
    this.vinoSeleccionadoEvent.emit(this.vinoSeleccionado);
  }

  /* Limpiar selección */
  limpiarSeleccion() {
    this.vinoSeleccionado = undefined;
  }

  /** Helpers */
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

  normalizeOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }
}