import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { ComprasDetalleComponent } from '../mis-compras/compras-detalle/compras-detalle.component';
import {
  Tabs2Module,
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
  FormCheckComponent,
  FormCheckInputDirective,
  FormCheckLabelDirective,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { compraView } from '../../../models/dto/views/compraView';
import { ComprasService } from '../../../services/logistica/compras/compras.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import {
  ESTADO_COMPRA_BADGE_CLASS,
  ESTADO_COMPRA_LABEL,
  EstadoCompra,
} from '../../../models/enum/estadoCompra';
import { TabCompra } from '../../../models/compra';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { UsuarioCbo } from '../../../models/dto/dropdowns/usuarioCbo';
import { ComboService } from '../../../services/combos/combo.service';
import { FormsModule } from '@angular/forms';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { map, startWith, Subscription, switchMap } from 'rxjs';
@Component({
  selector: 'app-consultar-compra',
  standalone: true,
  imports: [
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ButtonDirective,
    TableDirective,
    TooltipDirective,
    BadgeModule,
    Tabs2Module,
    CommonModule,
    DataStatePanelComponent,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    IconDirective,

    LoadingSpinnerComponent,
    EmptyResultsComponent,
    ComprasDetalleComponent,

    FormsModule,
    FormCheckComponent,
    FormCheckInputDirective,
    FormCheckLabelDirective,
    AppPaginationComponent,
  ],
  templateUrl: './consultar-compra.component.html',
  styleUrl: './consultar-compra.component.scss',
})
export class ConsultarCompraComponent implements OnInit {
  // Opciones de usuarios
  usuarios: UsuarioCbo[] = [];

  EstadoCompra = EstadoCompra;

  detalleCompra: {
    cabecera: compraView | null;
    items: compraView[];
  } | null = null;

  loadingDetalle = false;
  loading = false;

  // Filtros
  idUsuarioSeleccionado: number | '' = '';
  fechaInicio?: string;
  fechaFin?: string;
  filtroAplicado = false;

  estadoBadgeClass = ESTADO_COMPRA_BADGE_CLASS;
  EstadoCompraLabel = ESTADO_COMPRA_LABEL;

  private websocketService = inject(WebsocketService);
  private subscription?: Subscription;
  private refresh$ = this.websocketService.compras$.pipe(
    map(() => void 0)
  );

  normalizarEstado(estado: string): EstadoCompra {
    return estado.toUpperCase() as EstadoCompra;
  }

  private filtrosAplicados = {
    idUsuario: null as number | null,
    fechaInicio: null as string | null,
    fechaFin: null as string | null,
  };

  // Paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  tabActiva: TabCompra = 'confirmadas';
  pagina = 1;

  ngOnInit(): void {
    this.logger.info('[ConsultarCompraComponent] Inicializando componente');
    // this.cargarComprasConfirmadas();
    this.websocketService.connect();
    this.initStreams();
    this.cargarUsuarios();
  }

  /** Cargar usuarios en combo */
  private cargarUsuarios() {
    this.comboService.listarComboUsuarios().subscribe({
      next: (data: UsuarioCbo[]) => {
        this.usuarios = data;
        this.logger.info('[ConsultarCompraComponent] Usuarios cargados', data);
      },
      error: (err) => {
        this.logger.error(
          '[ConsultarCompraComponent] Error al cargar usuarios',
          err,
        );
        this.notify.error(
          err.error?.message || 'Error inesperado al cargar usuarios',
        );
      },
    });
  }

  private initStreams(): void {
    this.logger.info('📡 Suscribiendo stream de compras');

    this.subscription?.unsubscribe(); // 🔥 CLAVE

    this.subscription = this.refresh$
      .pipe(
        startWith(void 0),
        switchMap(() => {
          this.logger.info('🔄 Recargando compras por evento WS');
          this.loading = true;
          return this.getCompras$();
        })
      )
      .subscribe({
        next: (res: any) => {
          this.procesarRespuesta(res);
        },
        error: (err) => {
          this.loading = false;
          this.logger.error('❌ Error en stream de compras', err);
        }
      });
  }

  private getCompras$() {

    if (this.filtroAplicado) {
      return this.comprasService.filtrarComprasPorUsuarioYFechas(
        this.idUsuarioSeleccionado || undefined,
        this.fechaInicio,
        this.fechaFin,
        this.paginaActual,
        this.limite
      );
    }

    switch (this.tabActiva) {
      case 'confirmadas':
        return this.comprasService.listarComprasConfirmadas(
          this.paginaActual,
          this.limite
        );

      case 'pendientes':
        return this.comprasService.listarComprasPendientes();

      case 'anuladas':
        return this.comprasService.listarComprasAnuladas(
          this.paginaActual,
          this.limite
        );

      default:
        throw new Error('Tab no soportada'); 
    }
  }

  private procesarRespuesta(res: any) {
    this.loading = false;

    // 🔥 limpiar siempre
    this.comprasPendientes = [];
    this.comprasRealizadas = [];
    this.comprasAnuladas = [];

    // 🔥 CASO FILTRO
    if (this.filtroAplicado) {
      if (!res.success) {
        this.notify.warning(res.message);
        return;
      }

      const data = res.data ?? [];

      this.comprasRealizadas = data.map((c: any) => ({
        ...c,
        estado: this.normalizarEstado(c.estado),
      }));

      this.totalPaginas = res.totalPaginas ?? 1;
      this.totalRegistros = res.totalRegistros ?? data.length;
      return;
    }

    // 🔥 CASO NORMAL POR TAB
    switch (this.tabActiva) {
      case 'confirmadas':
        this.comprasRealizadas = res.compras.map((c: any) => ({
          ...c,
          estado: this.normalizarEstado(c.estado),
        }));
        this.totalRegistros = res.total;
        this.totalPaginas = Math.ceil(res.total / this.limite);
        break;

      case 'pendientes':
        this.comprasPendientes = res.map((c: any) => ({
          ...c,
          estado: this.normalizarEstado(c.estado),
        }));
        this.totalRegistros = this.comprasPendientes.length;
        break;

      case 'anuladas':
        this.comprasAnuladas = res.compras.map((c: any) => ({
          ...c,
          estado: this.normalizarEstado(c.estado),
        }));
        this.totalRegistros = res.total;
        this.totalPaginas = Math.ceil(res.total / this.limite);
        break;
    }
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


  // handleChange(tab: string | number | undefined) {
  //   if (!tab) return;

  //   this.tabActiva = tab as TabCompra;
  //   this.paginaActual = 1;

  //   // Limpiza de las otras listas
  //   this.comprasAnuladas = [];
  //   this.comprasPendientes = [];
  //   this.comprasRealizadas = [];

  //   switch (this.tabActiva) {
  //     case 'confirmadas':
  //       this.cargarComprasConfirmadas();
  //       break;
  //     case 'pendientes':
  //       this.cargarComprasPendientes();
  //       break;
  //     case 'anuladas':
  //       this.cargarComprasAnuladas();
  //       break;
  //   }
  //   this.logger.debug(`🔄 Evento de cambio de pestaña ${tab}`);
  // }
  handleChange(tab: string | number | undefined) {
    if (!tab) return;

    this.tabActiva = tab as TabCompra;
    this.paginaActual = 1;
    this.filtroAplicado = false;

    this.initStreams(); // 🔥 re-ejecuta flujo
  }

  @ViewChild('modalCompraDetalle') modalCompraDetalle!: ModalComponent;
  errorMessage: string | null = null;

  modalVisible = false;

  // Cascarón de datos
  comprasPendientes: compraView[] = [];
  comprasRealizadas: compraView[] = [];
  comprasAnuladas: compraView[] = [];
  compraSeleccionada: compraView | null = null;

  constructor(
    private comprasService: ComprasService,
    private comboService: ComboService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) { }

  /** Cambiar página */
  // cambiarPagina(pagina: number) {
  //   if (pagina < 1 || pagina > this.totalPaginas) return;

  //   this.paginaActual = pagina;

  //   // 🔥 si hay filtros activos → filtrar
  //   if (this.idUsuarioSeleccionado || this.fechaInicio || this.fechaFin) {
  //     this.filtrarCompras();
  //     return;
  //   }

  //   // comportamiento normal por pestaña
  //   switch (this.tabActiva) {
  //     case 'confirmadas':
  //       this.cargarComprasConfirmadas();
  //       break;
  //     case 'anuladas':
  //       this.cargarComprasAnuladas();
  //       break;
  //   }
  // }
  cambiarPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.paginaActual = pagina;

    this.initStreams(); // 🔥
  }

  /** Filtrar compras confirmadas por usuario y fechas */
  // filtrarCompras() {
  //   if (!this.idUsuarioSeleccionado && !this.fechaInicio && !this.fechaFin) {
  //     this.notify.warning('Debes seleccionar al menos un filtro');
  //     return;
  //   }

  //   this.logger.debug('🔍 Filtrando compras admin', {
  //     idUsuario: this.idUsuarioSeleccionado,
  //     fechaInicio: this.fechaInicio,
  //     fechaFin: this.fechaFin,
  //   });

  //   if (this.fechaInicio && this.fechaFin && this.fechaInicio > this.fechaFin) {
  //     this.notify.warning('La fecha inicio no puede ser mayor a la fecha fin');
  //     return;
  //   }

  //   this.loading = true;

  //   this.comprasService
  //     .filtrarComprasPorUsuarioYFechas(
  //       this.idUsuarioSeleccionado || undefined,
  //       this.fechaInicio,
  //       this.fechaFin,
  //       this.paginaActual,
  //       this.limite
  //     )
  //     .subscribe({
  //       next: (res) => {
  //         if (!res.success) {
  //           this.notify.warning(res.message);
  //           this.loading = false;
  //           return;
  //         }

  //         const data = res.data ?? [];

  //         this.comprasRealizadas = data.map((c) => ({
  //           ...c,
  //           estado: this.normalizarEstado(c.estado),
  //         }));

  //         this.totalPaginas = res.totalPaginas ?? 1;
  //         this.totalRegistros = res.totalRegistros ?? data.length;

  //         this.filtrosAplicados = {
  //           idUsuario: this.idUsuarioSeleccionado || null,
  //           fechaInicio: this.fechaInicio ?? null,
  //           fechaFin: this.fechaFin ?? null,
  //         };

  //         this.filtroAplicado = true;
  //         this.loading = false;
  //       },

  //       error: (err) => {
  //         this.loading = false;
  //         this.notify.error(
  //           err?.error?.message || 'Ocurrió un error al filtrar las compras'
  //         );
  //         this.logger.error('❌ Error filtro admin', err);
  //       },
  //     });
  // }
  filtrarCompras() {
    if (!this.idUsuarioSeleccionado && !this.fechaInicio && !this.fechaFin) {
      this.notify.warning('Debes seleccionar al menos un filtro');
      return;
    }

    this.filtroAplicado = true;
    this.paginaActual = 1;

    this.initStreams(); // 🔥
  }

  /** Limpiar filtros */
  // limpiarFiltros() {
  //   this.idUsuarioSeleccionado = '';
  //   this.fechaInicio = undefined;
  //   this.fechaFin = undefined;

  //   this.filtrosAplicados = {
  //     idUsuario: this.idUsuarioSeleccionado || null,
  //     fechaInicio: this.fechaInicio ?? null,
  //     fechaFin: this.fechaFin ?? null,
  //   };

  //   this.filtroAplicado = false;
  //   this.paginaActual = 1;

  //   this.cargarComprasConfirmadas();
  // }
  limpiarFiltros() {
    this.idUsuarioSeleccionado = '';
    this.fechaInicio = undefined;
    this.fechaFin = undefined;

    this.filtroAplicado = false;
    this.paginaActual = 1;

    this.initStreams(); // 🔥
  }

  /** Mostrar modal de detalle de compra */
  mostrarModalCompra(compra: compraView) {
    this.logger.debug(`🔎 Abriendo modal detalle compra ID=${compra.idCompra}`);

    this.modalVisible = true;
    this.loadingDetalle = true;
    this.detalleCompra = null;

    this.comprasService.obtenerDetalleCompraAdmin(compra.idCompra).subscribe({
      next: (filas) => {
        this.detalleCompra = filas.length
          ? { cabecera: filas[0], items: filas }
          : null;
      },
      error: () => {
        this.notify.error('No se pudo cargar el detalle de la compra');
        this.modalVisible = false;
      },
      complete: () => {
        this.loadingDetalle = false;
      },
    });
  }

  /** Cerrar modal de detalle de compra */
  cerrarModalCompra() {
    this.logger.debug('🔎 Cerrando modal de detalle de compra');
    this.modalVisible = false;
  }

  mostrarReporte() {
    this.logger.debug('📥 Mostrando reporte de compra...');
  }

  /** Listar compras confirmadas */
  cargarComprasConfirmadas() {
    this.loading = true;
    this.errorMessage = null;

    this.comprasService
      .listarComprasConfirmadas(this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.comprasRealizadas = res.compras.map((c) => ({
            ...c,
            estado: this.normalizarEstado(c.estado),
          }));

          this.totalRegistros = res.total;
          this.totalPaginas = Math.ceil(res.total / this.limite);
          this.loading = false;

          this.logger.table(
            'Compras confirmadas',
            this.comprasRealizadas.map((c) => ({
              ID: c.idCompra,
              Código: c.codCompra,
              Usuario: c.usuario,
              Total: c.totalCompra,
              Estado: c.estado,
              Fecha: c.fechaCompra,
            })),
          );
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage =
            'No fue posible cargar tu lista de compras, intenta nuevamente más tarde.';
          this.logger.error('❌ Error al cargar compras del usuario', err);
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
  }

  /** Cerrar compra */
  cambiarEstado(compra: compraView, event: Event) {
    const checked = (event.target as HTMLInputElement).checked;

    this.logger.debug(
      `🔄 Cambiando estado compra ID=${compra.idCompra} cerrada=${checked}`,
    );

    this.comprasService
      .cambiarEstadoCompra(compra.idCompra, checked)
      .subscribe({
        next: (res) => {
          if (res.success) {
            this.notify.success(res.message);

            // Actualizar estado visualmente sin recargar
            compra.estado = checked
              ? EstadoCompra.CERRADA
              : EstadoCompra.CONFIRMADA;
          } else {
            this.notify.error(res.message);
          }
        },
        error: () => {
          this.notify.error('No se pudo cambiar el estado');
        },
      });
  }

  /** Cargar compras pendientes */
  cargarComprasPendientes() {
    this.loading = true;
    this.errorMessage = null;
    this.logger.info('🔍 Cargando compras pendientes');

    this.comprasService.listarComprasPendientes().subscribe({
      next: (compras) => {
        this.comprasPendientes = compras.map((c) => ({
          ...c,
          estado: this.normalizarEstado(c.estado),
        }));

        this.totalRegistros = this.comprasPendientes.length;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar compras pendientes';
        this.loading = false;
      },
    });
  }

  /** Cargar compras anuladas */
  cargarComprasAnuladas() {
    this.loading = true;
    this.errorMessage = null;

    this.comprasService
      .listarComprasAnuladas(this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.comprasAnuladas = res.compras.map((c) => ({
            ...c,
            estado: this.normalizarEstado(c.estado),
          }));

          this.totalRegistros = res.total;
          this.totalPaginas = Math.ceil(res.total / this.limite);
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Error al cargar compras anuladas';
          this.loading = false;
        },
      });
  }
}
