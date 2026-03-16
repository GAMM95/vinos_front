import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  ButtonDirective,
  TableDirective,
  TooltipDirective,
  BadgeModule,
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
} from '@coreui/angular';
import { ComprasService } from '../../../services/logistica/compras/compras.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { compraView } from '../../../models/dto/views/compraView';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { ComprasDetalleComponent } from './compras-detalle/compras-detalle.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  ESTADO_COMPRA_BADGE_CLASS,
  EstadoCompra,
} from '../../../models/enum/estadoCompra';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';

@Component({
  selector: 'app-mis-compras',
  standalone: true,
  imports: [
    CommonModule,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ButtonDirective,
    TableDirective,
    IconDirective,
    TooltipDirective,
    BadgeModule,

    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,

    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    ReactiveFormsModule,
    ComprasDetalleComponent,
    ConfirmDialogComponent,
    AppPaginationComponent,
  ],
  templateUrl: './mis-compras.component.html',
  styleUrl: './mis-compras.component.scss',
})
export class MisComprasComponent implements OnInit {
  // Datos cargados
  compras: compraView[] = [];
  compraSeleccionada: compraView | null = null;

  detalleCompra: {
    cabecera: compraView | null;
    items: compraView[];
  } | null = null;

  EstadoCompra = EstadoCompra;
  estadoBadgeClass = ESTADO_COMPRA_BADGE_CLASS;

  filtroFechasForm!: FormGroup;

  // Estados del componente
  loading = false;
  loadingDetalle = false;
  errorMessage: string | null = null;
  filtroAplicado = false; // indica si hay un filtro activo

  modalVisible = false;
  modalEditarCompraVisible = false;

  mostrarConfirmAnular = false;
  mostrarConfirmRevertir = false;

  loadingAnular = false;
  loadingRevertir = false;

  compraAEliminar: compraView | null = null;
  compraARevertir: compraView | null = null;

  // Paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  // Otros
  esAdmin = true;

  @ViewChild('modalEditarCompra') modalEditarCompra!: ModalComponent;
  @ViewChild('modalCompraDetalle') modalCompraDetalle!: ComprasDetalleComponent;

  constructor(
    private comprasService: ComprasService,
    private logger: LoggerService,
    private notify: NotificationService,
    private fb: FormBuilder,
  ) { }

  /** Inicializar componente */
  ngOnInit(): void {
    this.initFiltroFechas();
    this.cargarData();
  }

  /** Helpers */
  normalizarEstado(estado: string): EstadoCompra {
    return estado.toUpperCase() as EstadoCompra;
  }

  private hayFiltroActivo(): boolean {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;
    return !!fechaInicio && !!fechaFin; // solo verdadero si las dos fechas están presentes
  }

  /** Filtros */
  // Inicializar el filtro de fechas
  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      fechaInicio: [''],
      fechaFin: [''],
    });

    // Cada vez que cambia cualquier fecha, volver a mostrar "Filtrar"
    this.filtroFechasForm.valueChanges.subscribe(
      ({ fechaInicio, fechaFin }) => {
        this.logger.debug(
          `📅 Filtro actualizado → inicio: ${fechaInicio || '—'} | fin: ${fechaFin || '—'}`,
        );
        this.filtroAplicado = false; // ❌ vuelve a mostrar el botón de filtrar
      },
    );
  }

  /** Limpiar filtros */
  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros de compras');
    this.filtroFechasForm.reset();
    this.paginaActual = 1;
    this.cargarData();
    this.filtroAplicado = false;
  }

  /** Filtrar compras según fechas seleccionadas */
  filtrarCompras(): void {
    if (!this.filtroFechasForm.valid) return;

    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    // Validar que ambas fechas estén presentes
    if (!fechaInicio || !fechaFin) {
      this.notify.warning('Debes ingresar ambas fechas para filtrar');
      this.logger.warn('❌ Filtro incompleto', { fechaInicio, fechaFin });
      return;
    }

    // Reiniciamos la página a la 1 antes de filtrar
    this.paginaActual = 1;

    this.logger.debug('🔍 Aplicando filtro de fechas', {
      fechaInicio,
      fechaFin,
    });

    // Cargar los datos con el filtro aplicado
    this.cargarData();
    this.filtroAplicado = true;
  }

  /** Cargar compras  */
  private cargarData(): void {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    this.logger.info('🔍 Preparando cargarData', {
      fechaInicio,
      fechaFin,
      pagina: this.paginaActual,
    });

    // Validar rango de fechas: si se quiere filtrar, deben estar ambas
    if ((fechaInicio && !fechaFin) || (!fechaInicio && fechaFin)) {
      this.notify.warning('Debes ingresar ambas fechas para filtrar');
      this.logger.warn('❌ Filtro incompleto', { fechaInicio, fechaFin });
      return; // salir sin llamar al SP
    }

    this.loading = true;
    this.errorMessage = null;

    // Elegir el request según si hay filtro activo
    const request$ = this.hayFiltroActivo()
      ? this.comprasService.filtrarMisComprasPorFechas(
        fechaInicio,
        fechaFin,
        this.paginaActual,
        this.limite,
      )
      : this.comprasService.listarComprasUsuario(
        this.paginaActual,
        this.limite,
      );

    request$.subscribe({
      next: (res) => {
        this.loading = false;
        this.logger.info('✅ Response de cargarData', res);

        // Validar exito 
        if (!res.success) {
          this.compras = [];
          this.totalRegistros = 0;
          this.totalPaginas = 1;
          this.notify.warning(res.message || 'No se encontraron compras');
          this.logger.info('🧩 No se encontraron compras', {
            mensaje: res.message,
          });
          return;
        }

        // Validar si hay datos
        if (!res.success || !res.data?.length) {
          this.compras = [];
          this.totalRegistros = 0;
          this.totalPaginas = 1;

          // Mostrar advertencia si no hay resultados
          this.logger.info('🧩 No se encontraron compras', {
            mensaje: res.message,
          });
          return;
        }

        // Asignar datos recibidos
        this.compras = res.data;
        this.paginaActual = res.pagina ?? 1;
        this.totalPaginas = res.totalPaginas ?? 1;
        this.totalRegistros = res.totalRegistros ?? res.data.length;

        this.logger.debug('🧩 Compras asignadas al componente', this.compras);
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error cargarData', err);
        this.notify.error(
          err?.error?.message || 'Error inesperado al cargar compras',
        );

        if (err.status === 401 || err.status === 403) {
          this.logger.warn('🔒 Usuario no autorizado o sesión expirada');
        }
      },
    });
  }

  /** Paginacion */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.logger.debug(`➡️ Cambio de página → ${pagina}`);
    this.paginaActual = pagina;
    this.cargarData();
  }

  /** Mostrar modal de detalle de compra */
  mostrarModalCompra(compra: compraView): void {
    this.logger.debug(`🔎 Detalle compra ID=${compra.idCompra}`);

    this.modalVisible = true;
    this.loadingDetalle = true;
    this.detalleCompra = null;

    const request$ = this.esAdmin
      ? this.comprasService.obtenerDetalleCompraAdmin(compra.idCompra)
      : this.comprasService.obtenerDetalleCompraUsuario(compra.idCompra);

    request$.subscribe({
      next: (filas) => {
        this.detalleCompra = filas.length
          ? { cabecera: filas[0], items: filas }
          : null;
      },
      error: () => {
        this.notify.error('No se pudo cargar el detalle');
        this.detalleCompra = null;
      },
      complete: () => (this.loadingDetalle = false),
    });
  }

  /** Cerrar modal de detalle de compra  */
  cerrarModalCompra(): void {
    this.logger.debug('🔎 Cerrando modal de detalle de compra');
    this.modalVisible = false;
  }

  /** Mostrar reporte de compra */
  mostrarReporte() {
    this.logger.debug('📥 Mostrando reporte de compra...');
  }

  /** Mostrar dialogo de confirmación para anular compra */
  mostrarConfirmacionAnular(compra: compraView) {
    this.logger.debug(
      '🧨 Solicitud de anular:',
      compra.idCompra,
      compra.codCompra,
    );
    // Fuerza cambio de estado siempre
    this.resetConfirmAnular();
    setTimeout(() => {
      this.compraAEliminar = compra;
      this.mostrarConfirmAnular = true;
    });
  }

  /** Resetear confirmacion de anular compra */
  resetConfirmAnular(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmAnular = false;
    this.compraAEliminar = null;
    this.loadingAnular = false;
  }

  /** Anular compra */
  confirmarAnularCompra(): void {
    if (!this.compraAEliminar) return;

    this.loadingAnular = true;

    this.comprasService.anularCompra(this.compraAEliminar.idCompra).subscribe({
      next: (res) => {
        this.logger.debug(`🔄 [Estado] ${res.message}`);
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmAnular();
          this.cargarData();
        } else {
          this.loadingAnular = false;
          this.notify.warning(res?.message || 'No se pudo anular la compra');
          this.logger.warn(res?.message || 'No se pudo anular la compra');
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al anular compra', err);
        this.resetConfirmAnular();
        this.notify.error(err.error?.message || 'Error inesperado al anular');
      },
    });
  }

  /** Mostrar dialogo de confirmación para revertir compra */
  mostrarConfirmacionRevertir(compra: compraView) {
    this.logger.debug(
      '🧨 Solicitud de revertir:',
      compra.idCompra,
      compra.codCompra,
    );
    // Fuerza cambio de estado siempre
    this.resetConfirmRevertir();
    setTimeout(() => {
      this.compraARevertir = compra;
      this.mostrarConfirmRevertir = true;
    });
  }

  /** Resetear confirmacion de revertir compra */
  resetConfirmRevertir(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmRevertir = false;
    this.compraARevertir = null;
    this.loadingRevertir = false;
  }

  /** Revertir compra */
  confirmarRevertirCompra(): void {
    if (!this.compraARevertir) return;

    this.loadingRevertir = true;

    this.comprasService
      .revertirCompra(this.compraARevertir.idCompra)
      .subscribe({
        next: (res) => {
          this.logger.debug(`🔄 [Estado] ${res.message}`);
          if (res?.success) {
            this.notify.success(res.message);
            this.resetConfirmRevertir();
            this.cargarData();
          } else {
            this.loadingRevertir = false;
            this.notify.warning(
              res?.message || 'No se pudo revertir la compra',
            );
            this.logger.warn(res?.message || 'No se pudo revertir la compra');
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al revertir compra', err);
          this.resetConfirmRevertir();
          this.notify.error(
            err.error?.message || 'Error inesperado al revertir',
          );
        },
      });
  }
}
