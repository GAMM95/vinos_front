import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DetalleVentaView } from '../../../../models/dto/views/DetalleVentaView';
import { LoggerService } from '../../../../core/services/logger.service';
import { VentasService } from '../../../../services/ventas/ventas/ventas.service';
import { TableDirective } from '@coreui/angular';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';

@Component({
  selector: 'app-detalle-venta',
  standalone: true,
  imports: [CommonModule, TableDirective, LoadingSpinnerComponent, EmptyResultsComponent],
  templateUrl: './detalle-venta.component.html',
  styleUrl: './detalle-venta.component.scss',
})
export class DetalleVentaComponent implements OnChanges {

  @Input() venta: any | null = null;
  @Output() close = new EventEmitter<void>();

  loading = false;
  detalleVentas: DetalleVentaView[] = [];

  constructor(
    private logger: LoggerService,
    private ventasService: VentasService,
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['venta'] && this.venta?.idVenta) {
      this.cargarDetalle(this.venta.idVenta);
    }
  }

  /** Cargar detalle de venta */
  private cargarDetalle(idVenta: number): void {
    this.loading = true;

    this.ventasService.listarDetalleVenta(idVenta).subscribe({
      next: (data) => {
        this.logger.info('✅ Detalle cargado', data);
        this.detalleVentas = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error cargando detalle', err);
      }
    });
  }

  cerrar(): void {
    this.logger.debug('Cerrando modal de detalle de venta');
    this.close.emit();
  }
}