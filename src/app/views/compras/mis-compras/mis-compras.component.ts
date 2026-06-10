import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';

import { CardComponent, CardHeaderComponent, CardBodyComponent, ButtonDirective, TableDirective, TooltipDirective, BadgeModule, ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, } from '@coreui/angular';

import { ComprasService } from '../../../services/logistica/compras/compras.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { compraView } from '../../../models/dto/views/compraView';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ESTADO_COMPRA_BADGE_CLASS, EstadoCompra, } from '../../../models/enum/estadoCompra';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { combineLatest, map, startWith, Subject, switchMap, tap, } from 'rxjs';
import { ReportesService } from '../../../services/reportes/reportes.service';
import { VisorPdfComponent } from '../../../shared/components/visor-pdf/visor-pdf.component';
import { Observable, shareReplay } from 'rxjs';

@Component({
  selector: 'app-mis-compras',
  standalone: true,
  imports: [CommonModule, CardComponent, CardHeaderComponent, CardBodyComponent, ButtonDirective, TableDirective, IconDirective, TooltipDirective, BadgeModule,
    ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, VisorPdfComponent,
    DataStatePanelComponent, LoadingSpinnerComponent, EmptyResultsComponent, ReactiveFormsModule, ConfirmDialogComponent, AppPaginationComponent,],
  templateUrl: './mis-compras.component.html',
  styleUrl: './mis-compras.component.scss',
})
export class MisComprasComponent implements OnInit {

  private filtroTrigger$ = new Subject<void>();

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
  filtroAplicado = false;

  modalVisible = false;
  modalEditarCompraVisible = false;

  mostrarConfirmAnular = false;
  mostrarConfirmRevertir = false;

  loadingAnular = false;
  loadingRevertir = false;

  compraAEliminar: compraView | null = null;
  compraARevertir: compraView | null = null;

  esAdmin = true;
  pdf$?: Observable<Blob>;

  // Paginacion
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 5;
  maxPaginasVisibles = 3;

  //  STREAMS
  private pagina$ = new Subject<number>();

  private websocketService = inject(WebsocketService);

  private refresh$ = this.websocketService.compras$.pipe(
    map(() => null),
    startWith(null)
  );

  @ViewChild('modalEditarCompra') modalEditarCompra!: ModalComponent;

  constructor(
    private comprasService: ComprasService,
    private logger: LoggerService,
    private notify: NotificationService,
    private fb: FormBuilder,
    public reportesService: ReportesService,
  ) {
    this.websocketService.connect();
  }

  /** Inicializar componente */
  ngOnInit(): void {
    this.initFiltroFechas();
    this.initStream();
  }

  /** 🔥 STREAM PRINCIPAL */
  private initStream(): void {

    combineLatest([
      this.refresh$,
      this.pagina$.pipe(startWith(this.paginaActual)),
      this.filtroTrigger$.pipe(startWith(null)) 
    ])
      .pipe(
        tap(() => {
          this.loading = true;
          this.errorMessage = null;
        }),
        switchMap(([_, pagina]) => {

          const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

          const request$ = (fechaInicio && fechaFin)
            ? this.comprasService.filtrarMisComprasPorFechas(
              fechaInicio,
              fechaFin,
              pagina,
              this.limite
            )
            : this.comprasService.listarComprasUsuario(
              pagina,
              this.limite
            );

          return request$;
        })
      )
      .subscribe({
        next: (res) => {

          this.loading = false;

          if (!res || !res.success || !res.data?.length) {
            this.compras = [];
            this.totalRegistros = 0;
            this.totalPaginas = 1;
            return;
          }

          this.compras = res.data;
          this.paginaActual = res.pagina ?? 1;
          this.totalPaginas = res.totalPaginas ?? 1;
          this.totalRegistros = res.totalRegistros ?? res.data.length;
        },
        error: (err) => {
          this.loading = false;
          this.logger.error('❌ Error stream compras', err);
          this.notify.error('Error al cargar compras');
        }
      });
  }

  /** Helpers */
  normalizarEstado(estado: string): EstadoCompra {
    return estado.toUpperCase() as EstadoCompra;
  }

  /** Filtros */
  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      fechaInicio: [''],
      fechaFin: [''],
    });

    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false;
    });
  }

  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros de compras');
    this.filtroFechasForm.reset();
    this.paginaActual = 1;
    this.filtroAplicado = false;
    this.pagina$.next(1);
  }

  filtrarCompras(): void {
    const { fechaInicio, fechaFin } = this.filtroFechasForm.value;

    if (!fechaInicio || !fechaFin) {
      this.notify.warning('Debes ingresar ambas fechas');
      return;
    }

    this.paginaActual = 1;
    this.pagina$.next(1);

    this.filtroTrigger$.next();

    this.filtroAplicado = true;
  }

  /** Paginacion */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.logger.debug(`➡️ Cambio de página → ${pagina}`);
    this.paginaActual = pagina;
    this.pagina$.next(pagina);
  }

  mostrarModalCompra(compra: compraView): void {
    this.logger.debug('📄 Abriendo visor PDF compra:', compra.idCompra);
    this.compraSeleccionada = compra;
    this.pdf$ = this.reportesService
      .descargarDetalleCompraPdf(compra.idCompra)
      .pipe(shareReplay(1)); // evita múltiples requests

    this.modalVisible = true;
  }

  cerrarModalCompra(): void {
    this.modalVisible = false;
    this.compraSeleccionada = null;
    this.pdf$ = undefined; // limpiar referencia
  }

  /** Mostrar dialogo de confirmación para anular compra */
  mostrarConfirmacionAnular(compra: compraView) {
    this.logger.debug(
      '🧨 Solicitud de anular:',
      compra.idCompra,
      compra.codCompra,
    );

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
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmAnular();

          // reactivo
          this.pagina$.next(this.paginaActual);

        } else {
          this.loadingAnular = false;
          this.notify.warning(res?.message);
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al anular compra', err);
        this.resetConfirmAnular();
        this.notify.error(err.error?.message);
      },
    });
  }

  mostrarConfirmacionRevertir(compra: compraView) {
    this.logger.debug(
      '🧨 Solicitud de revertir:',
      compra.idCompra,
      compra.codCompra,
    );

    this.resetConfirmRevertir();

    setTimeout(() => {
      this.compraARevertir = compra;
      this.mostrarConfirmRevertir = true;
    });
  }

  resetConfirmRevertir(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmRevertir = false;
    this.compraARevertir = null;
    this.loadingRevertir = false;
  }

  confirmarRevertirCompra(): void {
    if (!this.compraARevertir) return;

    this.loadingRevertir = true;

    this.comprasService.revertirCompra(this.compraARevertir.idCompra)
      .subscribe({
        next: (res) => {
          if (res?.success) {
            this.notify.success(res.message);
            this.resetConfirmRevertir();

            // reactivo
            this.pagina$.next(this.paginaActual);

          } else {
            this.loadingRevertir = false;
            this.notify.warning(res?.message);
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al revertir compra', err);
          this.resetConfirmRevertir();
          this.notify.error(err.error?.message);
        },
      });
  }
}