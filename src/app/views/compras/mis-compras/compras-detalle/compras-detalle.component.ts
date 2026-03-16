import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoggerService } from '../../../../core/services/logger.service';
import { compraView } from '../../../../models/dto/views/compraView';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import {
  EstadoCompra,
  ESTADO_COMPRA_BADGE_CLASS,
} from '../../../../models/enum/estadoCompra';

@Component({
  selector: 'app-compras-detalle',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './compras-detalle.component.html',
  styleUrl: './compras-detalle.component.scss',
})
export class ComprasDetalleComponent {
  estadoBadgeClass = ESTADO_COMPRA_BADGE_CLASS;
  normalizarEstado(estado: string): EstadoCompra {
    return estado.toUpperCase() as EstadoCompra;
  }

  // Evento de cerrar el modal
  @Output() close = new EventEmitter<void>();

  @Input() detalleCompra: {
    cabecera: compraView | null;
    items: compraView[];
  } | null = null;

  @Input() loading = false;

  constructor(private logger: LoggerService) {}

  /** Cerrar modal compra */
  cerrarModalCompra() {
    this.logger.debug('Cerrando modal de detalle de compra...');
    this.close.emit();
  }

  /** Mostrar reporte de detalle de compra */
  mostrarReporte() {
    this.logger.debug('📥 Mostrando reporte de compra...');
  }
}
