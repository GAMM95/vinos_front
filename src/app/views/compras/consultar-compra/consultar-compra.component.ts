import { Component, Input, OnInit, ViewChild } from '@angular/core';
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
import { compraView } from '../../../models/views/compraView';
import { ComprasService } from '../../../services/compras/compras.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import {
  ESTADO_COMPRA_BADGE_CLASS,
  EstadoCompra,
} from '../../../models/enum/estadoCompra';
import { TabCompra } from '../../../models/compra';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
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

    FormCheckComponent,
    FormCheckInputDirective,
    FormCheckLabelDirective,
    AppPaginationComponent,
  ],
  templateUrl: './consultar-compra.component.html',
  styleUrl: './consultar-compra.component.scss',
})
export class ConsultarCompraComponent implements OnInit {
  detalleCompra: {
    cabecera: compraView | null;
    items: compraView[];
  } | null = null;

  loadingDetalle = false;
  loading = false;

  estadoBadgeClass = ESTADO_COMPRA_BADGE_CLASS;
  normalizarEstado(estado: string): EstadoCompra {
    return estado.toUpperCase() as EstadoCompra;
  }

  // Paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  tabActiva: TabCompra = 'confirmadas';
  pagina = 1;

  ngOnInit(): void {
    this.cargarComprasConfirmadas();
  }

  handleChange(tab: string | number | undefined) {
    if (!tab) return;

    this.tabActiva = tab as TabCompra;
    this.pagina = 1;

    switch (this.tabActiva) {
      case 'confirmadas':
        this.cargarComprasConfirmadas();
        break;
      case 'pendientes':
        this.cargarComprasPendientes();
        break;
      case 'anuladas':
        this.cargarComprasAnuladas();
        break;
    }
    this.logger.debug(`🔄 Evento de cambio de pestaña ${tab}`);
  }

  @ViewChild('modalCompraDetalle') modalCompraDetalle!: ModalComponent;
  errorMessage: string | null = null;

  modalVisible = false;

  // 👉 Cascarón de datos
  comprasPendientes: compraView[] = [];
  comprasRealizadas: compraView[] = [];
  compraSeleccionada: compraView | null = null;

  constructor(
    private comprasService: ComprasService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Cambiar página */
  cambiarPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaActual = pagina;
    this.cargarComprasConfirmadas();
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

    this.comprasService.listarComprasConfirmadas(1, this.limite).subscribe({
      next: (res) => {
        this.comprasRealizadas = res.compras;
        this.totalRegistros = res.total;
        this.loading = false;
        this.errorMessage = null;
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
          'No fue posible cargar tu lista de compras, Intenta nuevamente más tarde.';
        this.logger.error('❌ Error al cargar compras del usuario', err);
        this.notify.error(err.error?.message || 'Error inesperado');
      },
    });
  }

  /** Cargar compras pendientes */
  cargarComprasPendientes() {
    this.loading = true;
    this.errorMessage = null;

    this.comprasService.listarComprasPendientes().subscribe({
      next: (compras) => {
        this.comprasPendientes = compras;
        this.totalRegistros = compras.length;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Error al cargar compras pendientes';
        this.loading = false;
      },
    });
  }

  cargarComprasAnuladas() {
    this.loading = true;
    this.errorMessage = null;

    this.comprasService
      .listarComprasAnuladas(this.pagina, this.limite)
      .subscribe({
        next: (res) => {
          this.comprasRealizadas = res.compras;
          this.totalRegistros = res.total;
          this.loading = false;
        },
        error: () => {
          this.errorMessage = 'Error al cargar compras anuladas';
          this.loading = false;
        },
      });
  }
}
