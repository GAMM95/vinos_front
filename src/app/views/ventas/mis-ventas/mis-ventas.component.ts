import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { VentasView } from '../../../models/dto/views/VentasView';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { VentasService } from '../../../services/ventas/ventas/ventas.service';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { ESTADO_VENTA_BADGE_CLASS, EstadoVenta } from '../../../models/enum/EstadoVenta';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { METODO_PAGO_BADGE_CLASS, METODO_PAGO_LABEL, MetodoPago } from '../../../models/enum/metodoPago';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { IconDirective } from '@coreui/icons-angular';
import { VisorComprobanteComponent } from '../visor-comprobante/visor-comprobante.component';

@Component({
  selector: 'app-mis-ventas',
  imports: [CommonModule, DataStatePanelComponent, EmptyResultsComponent, LoadingSpinnerComponent, IconDirective, VisorComprobanteComponent,
    CardComponent, CardHeaderComponent, CardBodyComponent, ButtonDirective, TableDirective, ConfirmDialogComponent, ReactiveFormsModule,
    AppPaginationComponent, TooltipDirective, ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent,
  ],
  templateUrl: './mis-ventas.component.html',
  styleUrl: './mis-ventas.component.scss',
})
export class MisVentasComponent {

  // Propiedades
  loading = false;
  loadingPrint = false;
  errorMessage: string | null = null;
  filtroAplicado = false; // indica si hay un filtro activo

  // Datos
  misVentas: VentasView[] = [];
  ventaSeleccionada: VentasView | null = null;

  modalDetalleVenta = false;
  modalVisor = false;

  // Badges
  estadoVenta = EstadoVenta;
  estadoBadgeClass = ESTADO_VENTA_BADGE_CLASS;

  metodoPagoLabel = METODO_PAGO_LABEL;
  metodoPagoBadgeClass = METODO_PAGO_BADGE_CLASS;

  // filtro de fechas
  filtroFechasForm!: FormGroup;

  // paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  // Modal cancelar venta
  mostrarAnularVenta = false;
  ventaAEliminar: VentasView | null = null;
  loadingAnular = false;

  // otros
  esAdmin = true;

  /** Constructor */
  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private ventasService: VentasService,
    private fb: FormBuilder,
  ) { }

  @ViewChild('visor') visor!: VisorComprobanteComponent;

  /* Inicializar ventas */
  ngOnInit(): void {
    this.initFiltroFechas();
    this.cargarVentas();
  }

  /** Helpers */
  normalizarEstado(estado: string): EstadoVenta {
    return estado.toUpperCase() as EstadoVenta;
  }

  normalizerMetodoPago(metodo: string): MetodoPago {
    return metodo.toUpperCase() as MetodoPago;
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
    this.logger.debug('🧹 Limpiando filtros de ventas');
    this.filtroFechasForm.reset();
    this.paginaActual = 1;
    this.cargarVentas();
    this.filtroAplicado = false;
  }

  /** Filtrar ventas según fechas seleccionadas */
  filtrarVentas(): void {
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
    this.cargarVentas();
    this.filtroAplicado = true;
  }

  /** Cargar ventas */
  private cargarVentas(): void {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    this.logger.info('🔍 Preparando cargarVentas', {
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
      ? this.ventasService.filtrarMisVentasPorFechas(
        fechaInicio,
        fechaFin,
        this.paginaActual,
        this.limite
      )
      : this.ventasService.listarVentasUsuario(
        this.paginaActual,
        this.limite
      );

    request$.subscribe({
      next: (res) => {
        this.loading = false;
        this.logger.info('✅ Response de cargarVentas', res);

        // Validar exito 
        if (!res.success || !res.data?.length) {
          this.misVentas = [];
          this.totalRegistros = 0;
          this.totalPaginas = 1;

          this.logger.info('🧩 No se encontraron ventas', {
            mensaje: res.message,
          });
          return;
        }

        // Asignar datos recibidos
        this.misVentas = res.data.map(v => ({
          ...v,
          metodoPago: v.metodoPago
            ? this.normalizerMetodoPago(v.metodoPago as string)
            : undefined as any
        }));

        this.paginaActual = res.pagina ?? 1;
        this.totalPaginas = res.totalPaginas ?? 1;
        this.totalRegistros = res.totalRegistros ?? res.data.length;

        this.logger.debug('🧩 Ventas realizadas por el usuario', this.misVentas);
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error cargarVentas', err);
        this.notify.error(
          err?.error?.message || 'Error inesperado al cargar ventas',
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
    this.cargarVentas();
  }

  /** Mostrar modal de visor de venta */
  mostrarModalVisor(venta: VentasView): void {
    this.logger.debug(`🔎 Visor venta idVenta=${venta.idVenta}`);
    this.ventaSeleccionada = { ...venta };
    this.modalVisor = true;
  }

  /** Cerrar modal de visor de venta  */
  cerrarModalVisor(): void {
    this.logger.debug('🔎 Cerrando modal de visor de venta');
    this.modalVisor = false;
    this.ventaSeleccionada = null;
  }

  reimprimirTicket(): void {
    if (!this.visor) return;
    this.logger.debug('🖨️ Reimprimir ticket desde MisVentasComponent');
    this.loadingPrint = true;
    this.visor.reimprimirTicket();
  }

  onPrintFinished(): void {
    this.loadingPrint = false;
  }

  /** Mostrar dialogo de confirmación para anular venta */
  mostrarConfirmacionAnular(venta: VentasView) {
    this.logger.debug(
      '🧨 Solicitud de anular:',
      venta.idVenta,
      venta.codVenta,
    );
    // Fuerza cambio de estado siempre
    this.resetConfirmAnular();
    setTimeout(() => {
      this.ventaAEliminar = venta;
      this.mostrarAnularVenta = true;
    });
  }

  /** Resetear confirmacion de anular compra */
  resetConfirmAnular(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarAnularVenta = false;
    this.ventaAEliminar = null;
    this.loadingAnular = false;
  }

  /** Anular venta */
  confirmarCancelarVenta() {
    if (!this.ventaAEliminar || this.loadingAnular) return;

    this.loadingAnular = true;

    this.ventasService.anularVenta(this.ventaAEliminar.idVenta).subscribe({
      next: (res) => {
        this.logger.debug(`🔄 [Estado] ${res.message}`);
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmAnular();
          this.cargarVentas();
        } else {
          this.loadingAnular = false;
          this.notify.warning(res?.message || 'No se pudo anular la venta');
          this.logger.warn(res?.message || 'No se pudo anular la venta');
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al anular venta', err);
        this.notify.error(err.error?.message || 'Error inesperado al anular');
        this.resetConfirmAnular(); //  cierre consistente del modal
      },
    });
  }

}
