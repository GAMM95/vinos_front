import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PrecioView } from '../../../../models/dto/views/PrecioView';
import { PreciosService } from '../../../../services/ventas/precios/precios.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { ESTADO_REGISTRO_BADGE_CLASS, ESTADO_REGISTRO_LABEL, EstadoRegistro } from '../../../../models/enum/estadoRegistro';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-historial',
  standalone: true,
  imports: [CommonModule, EmptyResultsComponent, LoadingSpinnerComponent],
  templateUrl: './historial.component.html',
  styleUrl: './historial.component.scss',
})
export class HistorialComponent implements OnChanges {

  // Eventos
  @Input() vinoSeleccionado: PrecioView | null = null;
  @Output() cerrar = new EventEmitter<void>();

  // Propiedades
  loading = false;
  historialPrecios: PrecioView[] = [];

  // Badges
  estadoBadgeClass = ESTADO_REGISTRO_BADGE_CLASS;
  estadoRegistroLabel = ESTADO_REGISTRO_LABEL;

  /* Constructor */
  constructor(
    private logger: LoggerService,
    private preciosService: PreciosService
  ) { }

  /* Estado de la UI */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['vinoSeleccionado']?.currentValue) {
      this.cargarHistorial();
    }
  }

  /** Cargar historial */
  private cargarHistorial(): void {
    if (!this.vinoSeleccionado) return;

    this.loading = true;

    this.logger.info(
      '📦 Cargando historial de precios...',
      this.vinoSeleccionado
    );

    this.preciosService
      .listarDetallePrecios(
        this.vinoSeleccionado.idVino,
        this.vinoSeleccionado.idSucursal
      )
      .subscribe({
        next: (data) => {
          this.historialPrecios = data;
          this.loading = false;

          this.logger.info(
            '✅ Historial de precios cargado correctamente',
            data
          );
        },
        error: (err) => {
          this.logger.error(
            '❌ Error al cargar historial de precios',
            err
          );
          this.loading = false;
        }
      });
  }

  /** Cerrar modal */
  cerrarModalHistorial() {
    this.logger.debug('Cerrando modal de historial de precios...');
    this.cerrar.emit();
  }

  /** Helpers */
  normalizeEstado(estado: string): EstadoRegistro {
    return estado.toUpperCase() as EstadoRegistro;
  }
}