import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlmacenView } from '../../../models/dto/views/almacenView';
import { AlmacenService } from '../../../services/logistica/almacen/almacen.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, TableDirective, TooltipDirective } from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { FormDistribucionComponent } from './form-distribucion/form-distribucion.component';
import { LoginService } from '../../../auth/services/login/login.service';
import { DistribucionSucursal } from '../../../models/distribucion';
import { DistribucionService } from '../../../services/logistica/distribucion/distribucion.service';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../models/enum/origenVino';

// WebSocket
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

// RxJS
import { Observable, switchMap, startWith, map } from 'rxjs';

@Component({
  selector: 'app-consultar-mercaderia',
  standalone: true,
  imports: [
    CommonModule,
    TableDirective,
    DataStatePanelComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    TooltipDirective,
    IconDirective,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
    FormDistribucionComponent,
  ],
  templateUrl: './consultar-mercaderia.component.html',
  styleUrl: './consultar-mercaderia.component.scss',
})
export class ConsultarMercaderiaComponent implements OnInit {

  private websocketService = inject(WebsocketService);

  stockDetallado: AlmacenView[] = [];
  stockPorVino: AlmacenView[] = [];
  stockPorOrigen: AlmacenView[] = [];

  modalDistribucion = false;
  productoSeleccionado: AlmacenView | null = null;

  @ViewChild(FormDistribucionComponent) formDistribucion!: FormDistribucionComponent;

  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  normalizarOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }

  isAdmin = false;

  loading: boolean = true;
  errorMessage: string | null = null;

  // Stream reactivo
  private refresh$!: Observable<void>;

  // Observables (opcionales, pero mantenidos)
  stockDetallado$!: Observable<AlmacenView[]>;
  stockPorVino$!: Observable<AlmacenView[]>;
  stockPorOrigen$!: Observable<AlmacenView[]>;

  constructor(
    private loginService: LoginService,
    private almacenService: AlmacenService,
    private logger: LoggerService,
    private distribucionService: DistribucionService,
    private notify: NotificationService
  ) {
    // conectar websocket
    this.websocketService.connect();

    // stream de refresh desde websocket
    this.refresh$ = this.websocketService.mercaderia$.pipe(
      map(() => void 0)
    );
  }

  ngOnInit(): void {
    this.validarRol();
    this.cargarDatos();
    this.initStreams();
  }

  /** Inicializar streams reactivos */
  private initStreams(): void {

    this.logger.info('📡 Suscribiendo streams de mercadería');

    // Detallado
    this.stockDetallado$ = this.refresh$.pipe(
      startWith(void 0),
      switchMap(() => this.almacenService.listarStockDetallado())
    );

    this.stockDetallado$.subscribe(data => {
      this.stockDetallado = data;
    });

    // Por vino
    this.stockPorVino$ = this.refresh$.pipe(
      startWith(void 0),
      switchMap(() => this.almacenService.listarStockPorVino())
    );

    this.stockPorVino$.subscribe(data => {
      this.stockPorVino = data;
    });

    // Por origen
    this.stockPorOrigen$ = this.refresh$.pipe(
      startWith(void 0),
      switchMap(() => {
        this.loading = true;
        return this.almacenService.listarStockPorOrigen();
      })
    );

    this.stockPorOrigen$.subscribe(data => {
      this.stockPorOrigen = data;
      this.loading = false;
    });

    // Log WebSocket
    this.websocketService.mercaderia$.subscribe(() => {
      this.logger.info('🔄 Evento mercadería recibido → refrescando datos');
    });
  }

  /** Carga inicial manual */
  cargarDatos() {
    this.loading = true;

    this.almacenService.listarStockDetallado().subscribe(data => this.stockDetallado = data);
    this.almacenService.listarStockPorVino().subscribe(data => this.stockPorVino = data);

    this.almacenService.listarStockPorOrigen().subscribe(data => {
      this.stockPorOrigen = data;
      this.loading = false;
    });
  }

  /** Validar rol */
  private validarRol() {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  /** Distribuir producto */
  distribuirProducto(): void {
    this.logger.info('🛒 Distribuyendo producto');
    this.formDistribucion.registrarDistribucion();
  }

  /** Enviar distribución */
  enviarDistribucion(data: DistribucionSucursal): void {
    this.logger.info('📦 Enviando distribución', data);

    this.distribucionService
      .registrarReparto(data)
      .subscribe({
        next: (resp: { success: boolean; mensaje: string }) => {

          if (resp.success) {
            this.notify.success(
              resp.mensaje || 'Distribución realizada correctamente'
            );

            this.cerrarModalDistribucion();

          } else {
            this.notify.warning(
              resp.mensaje || 'No se pudo realizar la distribución'
            );
          }

        },
        error: (err: unknown) => {
          this.logger.error('Error en distribución', err);
          this.notify.error('Error al distribuir producto');
        }
      });
  }

  /** Abrir modal */
  mostrarModalDistribucion(producto: AlmacenView) {
    this.logger.info('🛒 Mostrando modal de distribucion');
    this.productoSeleccionado = producto;
    this.modalDistribucion = true;
  }

  /** Cerrar modal */
  cerrarModalDistribucion(): void {
    this.logger.info('❌ Cerrando modal de distribucion');
    this.modalDistribucion = false;
  }
}