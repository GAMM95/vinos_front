import { Component, inject, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';

import { VentasView } from '../../../models/dto/views/VentasView';
import { ESTADO_VENTA_BADGE_CLASS, ESTADO_VENTA_LABEL, EstadoVenta } from '../../../models/enum/EstadoVenta';
import { METODO_PAGO_BADGE_CLASS, METODO_PAGO_LABEL, MetodoPago } from '../../../models/enum/metodoPago';

import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { VentasService } from '../../../services/ventas/ventas/ventas.service';
import { ComboService } from '../../../services/combos/combo.service';
import { UsuarioCbo } from '../../../models/dto/dropdowns/usuarioCbo';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { startWith, Subject, switchMap, tap } from 'rxjs';
import { VisorComprobanteComponent } from '../visor-comprobante/visor-comprobante.component';
@Component({
  selector: 'app-consultar-ventas',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule,
    DataStatePanelComponent,
    EmptyResultsComponent,
    LoadingSpinnerComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    TableDirective,
    IconDirective,
    AppPaginationComponent,
    ConfirmDialogComponent,
    ModalComponent,
    ModalHeaderComponent,
    ModalBodyComponent,
    ModalFooterComponent, ButtonDirective, TooltipDirective, VisorComprobanteComponent,
  ],
  templateUrl: './consultar-ventas.component.html',
  styleUrl: './consultar-ventas.component.scss',
})
export class ConsultarVentasComponent {
  // Después de los imports en la clase
  private websocketService = inject(WebsocketService);
  private pagina$ = new Subject<number>();

  @ViewChild('visor') visor!: VisorComprobanteComponent;

  ventas: VentasView[] = [];
  usuarios: UsuarioCbo[] = [];
  estadoVenta = EstadoVenta;

  loading = false;
  loadingPrint = false;
  errorMessage: string | null = null;

  // paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  // UI helpers
  estadoLabel = ESTADO_VENTA_LABEL;
  estadoBadgeClass = ESTADO_VENTA_BADGE_CLASS;

  metodoPagoLabel = METODO_PAGO_LABEL;
  metodoPagoBadgeClass = METODO_PAGO_BADGE_CLASS;

  // Modal cancelar venta
  mostrarAnularVenta = false;
  ventaAEliminar: VentasView | null = null;
  loadingAnular = false;

  // Modal detalle de venta
  ventaSeleccionada: VentasView | null = null;
  modalVisor = false;

  // Filtros
  filtroFechasForm!: FormGroup;
  idUsuarioSeleccionado: number | '' = '';
  fechaInicio?: string;
  fechaFin?: string;
  filtroAplicado = false;

  /** Constructor */
  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private ventasService: VentasService,
    private comboService: ComboService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.websocketService.connect();
    this.initFiltroFechas();
    this.cargarUsuarios();
    this.initStream();
  }

  private initStream(): void {
    this.websocketService.ventas$.pipe(
      startWith(null),
      tap(() => {
        // Si hay filtro activo no interrumpir
        if (this.filtroAplicado) return;
        this.loading = true;
        this.errorMessage = null;
      }),
      switchMap(() => {
        if (this.filtroAplicado) return [];
        return this.ventasService.listarTotalVentas(this.paginaActual, this.limite);
      })
    ).subscribe({
      next: (res: any) => {
        if (!res || this.filtroAplicado) return;

        if (res.success) {
          this.ventas = (res.data ?? []).map((v: any) => this.mapVenta(v));
          this.totalRegistros = res.totalRegistros ?? 0;
          this.totalPaginas = res.totalPaginas ?? 1;
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.loading = false;
        this.errorMessage = 'Error al cargar las ventas';
        this.logger.error('❌ Error stream ventas', err);
      }
    });
  }

  private cargarUsuarios(): void {
    this.comboService.listarComboUsuarios().subscribe({
      next: data => this.usuarios = data,
      error: err => {
        this.logger.error('Error al cargar usuarios', err);
        this.notify.error('Error al cargar usuarios');
      }
    });
  }

  // 🔥 NORMALIZADORES ROBUSTOS
  normalizarEstado(estado: any): EstadoVenta {
    const value = String(estado || '').toUpperCase();

    if (value in EstadoVenta) {
      return value as EstadoVenta;
    }

    this.logger.warn('Estado desconocido:', estado);
    return EstadoVenta.PENDIENTE;
  }

  normalizarMetodoPago(metodo: any): MetodoPago | null {
    if (!metodo) return null;
    const value = String(metodo).toUpperCase();
    if (value in MetodoPago) {
      return value as MetodoPago;
    }
    this.logger.warn('Método de pago desconocido:', metodo);
    return null;
  }

  private normalizarLista(data: VentasView[]): VentasView[] {
    return data.map(venta => ({
      ...venta,
      estado: this.normalizarEstado(venta.estado),
      metodoPago: this.normalizarMetodoPago(venta.metodoPago)
    }));
  }

  private mapVenta(v: VentasView): VentasView {
    return {
      ...v,
      estado: this.normalizarEstado(v.estado),
      metodoPago: this.normalizarMetodoPago(v.metodoPago),
      descuento: v.descuento ?? 0,
      total: v.total ?? 0
    };
  }

  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      idUsuario: [''],
      fechaInicio: [''],
      fechaFin: [''],
    });

    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false;
    });
  }

  /** Limpiar filtros */
  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros');
    this.filtroFechasForm.reset({
      idUsuario: '',
      fechaInicio: '',
      fechaFin: '',
    }); this.paginaActual = 1;
    this.filtroAplicado = false;
    this.cargarTodasLasVentas(1, this.limite);
  }

  private filtrarVentas(filtros: {
    idUsuario?: number;
    fechaInicio?: string;
    fechaFin?: string;
    pagina?: number;
    limite?: number;
  }): void {

    const { idUsuario, fechaInicio, fechaFin } = filtros;

    // Al menos un filtro debe estar presente
    if (!idUsuario && !fechaInicio && !fechaFin) {
      this.notify.warning('Seleccione al menos un filtro para filtrar las ventas.');
      return;
    }

    this.loading = true;
    this.ventas = [];
    this.totalRegistros = 0;
    this.filtroAplicado = true;
    this.paginaActual = filtros.pagina ?? 1;

    this.logger.info('🔎 Filtrando ventas', filtros);

    this.ventasService.filtrarVentasPorUsuarioYFechas(filtros).subscribe({
      next: resp => {

        if (resp.mensaje) {
          // Mensaje funcional del backend
          this.notify.warning(resp.mensaje);
          this.ventas = [];
          this.totalRegistros = 0;
        } else {
          // Datos válidos
          this.ventas = this.normalizarLista(resp.ventas);
          this.totalRegistros = resp.ventas.length;
        }

        this.loading = false;
        this.logger.info('✅ Resultado de filtros', this.ventas);
      },
      error: err => {
        this.logger.error('❌ Error al filtrar ventas', err);
        this.notify.error(err.error?.message || 'Ocurrió un error inesperado al filtrar ventas');
        this.ventas = [];
        this.totalRegistros = 0;
        this.loading = false;
      }
    });
  }

  /** Filtrar ventas por usuario y/o rango (Admin) */
  aplicarFiltroFechas(): void {
    const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

    this.filtrarVentas({
      idUsuario: idUsuario ? Number(idUsuario) : undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      pagina: 1,
      limite: this.limite,
    });
  }

  //  MÉTODO PRINCIPAL CORREGIDO
  cargarTodasLasVentas(pagina = 1, limite = 10): void {
    this.loading = true;
    this.errorMessage = null;

    this.ventasService.listarTotalVentas(pagina, limite).subscribe({
      next: res => {
        if (res.success) {
          this.ventas = (res.data ?? []).map(v => this.mapVenta(v));
          this.totalRegistros = res.totalRegistros ?? 0;
          this.totalPaginas = res.totalPaginas ?? 1;
        } else {
          this.notify.warning(res.message || 'No se pudieron cargar las ventas');
        }

        this.loading = false;
      },
      error: err => {
        this.loading = false;
        this.errorMessage = 'Error al cargar las ventas';
        this.logger.error('❌ Error al listar ventas', err);
      }
    });
  }

  /** Paginacion */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaActual = pagina;

    if (this.filtroAplicado) {
      this.aplicarFiltroFechas();
    } else {
      this.cargarTodasLasVentas(this.paginaActual, this.limite);
    }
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
    this.logger.debug('🖨️ Reimprimir ticket desde ConsultarVentasComponent');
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
          this.cargarTodasLasVentas();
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

  /** Verificar cualquier cambio en los filtros */
  onFiltroChange() {
    const cambio =
      this.filtrosAplicados.idUsuario !== this.idUsuarioSeleccionado ||
      this.filtrosAplicados.fechaInicio !== (this.fechaInicio ?? null) ||
      this.filtrosAplicados.fechaFin !== (this.fechaFin ?? null);

    if (cambio) {
      this.filtroAplicado = false;
    }
  }

  private filtrosAplicados = {
    idUsuario: null as number | null,
    fechaInicio: null as string | null,
    fechaFin: null as string | null,
  };
}