import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { MovimientosService } from '../../../../services/movimientos/movimientos.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { MovimientosView } from '../../../../models/dto/views/movimientosView';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { TIPO_MOVIMIENTO_BADGE_CLASS, TIPO_MOVIMIENTO_LABEL, TipoMovimiento } from '../../../../models/enum/tipoMovimiento';
import { METODO_PAGO_BADGE_CLASS, METODO_PAGO_LABEL, MetodoPago } from '../../../../models/enum/metodoPago';
import { CardBodyComponent, CardComponent, CardHeaderComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { AppPaginationComponent } from '../../../../shared/components/pagination/pagination.component';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ComboService } from '../../../../services/combos/combo.service';
import { UsuarioCbo } from '../../../../models/dto/dropdowns/usuarioCbo';

@Component({
  selector: 'app-consultar-movimientos',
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
  templateUrl: './consultar-movimientos.component.html',
  styleUrl: './consultar-movimientos.component.scss',
})
export class ConsultarMovimientosComponent implements OnInit {
  // Datos cargados
  totalRegistros = 0;
  loading = false;
  errorMessage: string | null = null;

  // Datos
  movimientos: MovimientosView[] = [];
  usuarios: UsuarioCbo[] = [];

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
    private comboService: ComboService,
    private fb: FormBuilder,
  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    this.filtroFechasForm = this.fb.group({
      idUsuario: [null],
      fechaInicio: [null],
      fechaFin: [null],
    });

    // Detectar cambios en cualquier input
    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false; 
    });

    this.cargarMovimientos(this.paginaActual, this.limite);
    this.cargarUsuarios();
  }

  /** Cargar usuarios en combo */
  private cargarUsuarios(): void {
    this.comboService.listarComboUsuarios().subscribe({
      next: data => this.usuarios = data,
      error: err => {
        this.logger.error('Error al cargar usuarios', err);
        this.notify.error('Error al cargar usuarios');
      }
    });
  }
  
  /** Cargar movimientos */
  cargarMovimientos(pagina = 1, limite = 10): void {
    this.loading = true;
    this.errorMessage = null;

    this.movimientoService.listarTotalMovimientos(pagina, limite).subscribe({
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
    const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

    // Al menos un filtro debe estar presente
    if (!idUsuario && !fechaInicio && !fechaFin) {
      this.notify.warning('Seleccione al menos un filtro para filtrar los movimientos.');
      return;
    }

    this.loading = true;
    this.movimientos = [];
    this.filtroAplicado = true;
    this.paginaActual = 1;

    this.movimientoService
      .filtrarMovimientosPorUsuarioORango({ idUsuario, fechaInicio, fechaFin, pagina: this.paginaActual, limite: this.limite })
      .subscribe({
        next: resp => {
          if (resp.mensaje) {
            // Mostrar mensaje del backend
            this.notify.warning(resp.mensaje);
            this.movimientos = [];
            this.totalRegistros = 0;
          } else {
            // Datos válidos
            this.movimientos = resp.movimientos.map(m => ({
              ...m,
              tipo: this.normalizerTipoMovimiento(m.tipo as string),
              metodoPago: this.normalizerMetodoPago(m.metodoPago as string),
            }));
            this.totalRegistros = resp.movimientos.length;
          }
          this.loading = false;
        },
        error: err => {
          this.logger.error('Error al filtrar movimientos', err.error?.message);
          this.notify.error(err.error?.message || 'Ocurrió un error inesperado al filtrar movimientos');
          this.movimientos = [];
          this.totalRegistros = 0;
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
    this.cargarMovimientos(this.paginaActual, this.limite);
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
    this.cargarMovimientos(pagina, this.limite);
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
