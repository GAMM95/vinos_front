import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../models/enum/origenVino';
import { ESTADO_STOCK_BADGE_CLASS, ESTADO_STOCK_LABEL, EstadoStock } from '../../../models/enum/estadoStock';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { LoggerService } from '../../../core/services/logger.service';
import { LoginService } from '../../../auth/services/login/login.service';
import { PrecioView } from '../../../models/dto/views/PrecioView';
import { PreciosService } from '../../../services/ventas/precios/precios.service';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, map, startWith, switchMap } from 'rxjs';
import { HistorialComponent } from './historial/historial.component';
import { FormAsignarPrecioComponent } from './form-asignar-precio/form-asignar-precio.component';
import { Precio } from '../../../models/precio';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

@Component({
  selector: 'app-establecer-precios',
  standalone: true,
  imports: [CommonModule, DataStatePanelComponent, EmptyResultsComponent, ReactiveFormsModule, LoadingSpinnerComponent, ButtonDirective,
    CardComponent, CardHeaderComponent, CardBodyComponent, TableDirective, TooltipDirective,
    ModalComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent,
    HistorialComponent, FormAsignarPrecioComponent
  ],
  templateUrl: './establecer-precios.component.html',
  styleUrl: './establecer-precios.component.scss',
})
export class EstablecerPreciosComponent {

  // Seguridad / roles
  isAdmin = false;

  // Propiedades
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;
  searchControl = new FormControl('');
  idSucursalSeleccionada?: PrecioView['idSucursal'];

  // Data
  productosStock: PrecioView[] = [];
  productosPorSucursal: Record<string, PrecioView[]> = {};

  /* Badges */
  // Estado de stock
  estadoBadgeClass = ESTADO_STOCK_BADGE_CLASS;
  estadoStockLabel = ESTADO_STOCK_LABEL;

  // Origen de stock
  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  // Modal
  modalHistorial = false;
  precioSeleccionado: PrecioView | null = null;
  vinoSeleccionado: PrecioView | null = null;
  modalAsignacionPrecio = false;

  private websocketService = inject(WebsocketService);
  private refresh$ = this.websocketService.precio$.pipe(
    map(() => void 0)
  );

  /* Constructor */
  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private loginService: LoginService,
    private preciosService: PreciosService,
  ) { }

  /* Cargar productos */
  ngOnInit(): void {
    this.validarRol();
    // this.cargarPrecios();
    this.websocketService.connect();
    this.initStreams();

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe(nombre => {

        if (!nombre) {
          this.cargarPrecios();
          return;
        }

        if (this.isAdmin) {
          this.filtrar(nombre);
        } else {
          this.filtrarVendedor(nombre);
        }
      });
  }

  /* Validar rol */
  private validarRol(): void {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  private initStreams(): void {
    this.logger.info('📡 Suscribiendo streams de precios');

    this.refresh$
      .pipe(
        startWith(void 0), // 👈 carga inicial
        switchMap(() => {
          this.logger.info('🔄 Recargando precios por stream');

          return this.isAdmin
            ? this.preciosService.listarTotalPreciosStock()
            : this.preciosService.listarPreciosMiSucursal();
        })
      )
      .subscribe({
        next: (data: PrecioView[]) => {
          this.productosStock = data;
          this.totalRegistros = data.length;

          if (this.isAdmin) {
            this.agruparPorSucursal(data);
          }
        },
        error: (err) => {
          this.logger.error('❌ Error en stream de precios', err);
        }
      });
  }

  /* cargar productos */
  cargarPrecios(): void {
    this.loading = true;
    this.errorMessage = null;

    const request$ = this.isAdmin
      ? this.preciosService.listarTotalPreciosStock()
      : this.preciosService.listarPreciosMiSucursal();

    request$.subscribe({
      next: (data: PrecioView[]) => {
        this.productosStock = data;
        this.totalRegistros = data.length;

        // Agrupar por sucursal para admin
        if (this.isAdmin) {
          this.agruparPorSucursal(data);
        }

        this.logger.info('✅ Productos cargados correctamente', data);
        this.loading = false;
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar productos', err);
        this.notify.error(err.error?.message || 'Ocurrió un error inesperado');
        this.errorMessage = 'No se pudo cargar el stock';
        this.loading = false;
      }
    });
  }

  /** Filtrar por nombre de vino o sucursal (ADMIN) */
  filtrar(nombreVino: string) {
    this.logger.info(`🔎 Filtrando precios por: "${nombreVino}"`);
    this.loading = true;
    this.preciosService
      .filtrarPorVinoOSucursal(nombreVino, this.idSucursalSeleccionada)
      .subscribe({
        next: (data) => {
          this.productosStock = data;
          this.totalRegistros = data.length;
          if (this.isAdmin) {
            this.agruparPorSucursal(data);
          }
          this.logger.info('✅ Resultados encontrados', data);
          this.loading = false;
        },
        error: (err) => {
          this.logger.error('Error filtrando precios', err);
          this.notify.error('No se pudo realizar la búsqueda');
          this.loading = false;
        }
      });
  }

  /* Filtrar por nombre de vino para el vendedor */
  filtrarVendedor(nombre: string) {
    this.logger.info(`🔎 Filtrando vinos de mi sucursal: "${nombre}"`);
    this.loading = true;

    this.preciosService.filtrarPorNombreVino(nombre)
      .subscribe({
        next: data => {

          this.productosStock = data;
          this.totalRegistros = data.length;

          this.logger.info('Resultados encontrados', data);

          this.loading = false;
        },
        error: err => {

          this.logger.error('Error filtrando vinos de mi sucursal', err);
          this.notify.error('No se pudo realizar la búsqueda');

          this.loading = false;
        }
      });
  }

  /* Asignar precio */
  asignarPrecio(precio: Precio) {
    this.preciosService.asignarPrecio(precio)
      .subscribe(res => {
        if (res.success) {
          this.notify.success(res.message);
          this.cerrarModalAsignacionPrecio();
        } else {
          this.notify.error(res.message);
        }
      });
  }

  /* Helpers */
  /* Agrupar por sucursal */
  private agruparPorSucursal(data: PrecioView[]): void {
    this.productosPorSucursal = data.reduce((acc, item) => {
      const sucursal = item.nombreSucursal || 'Sin sucursal';
      if (!acc[sucursal]) {
        acc[sucursal] = [];
      }
      acc[sucursal].push(item);
      return acc;
    }, {} as Record<string, PrecioView[]>);
  }

  normalizeEstado(estado: string): EstadoStock {
    const value = estado?.toUpperCase().replace(' ', '_');
    switch (value) {
      case 'DISPONIBLE':
        return EstadoStock.DISPONIBLE;
      case 'BAJO_STOCK':
        return EstadoStock.BAJO_STOCK;
      case 'AGOTADO':
        return EstadoStock.AGOTADO;
      default:
        return EstadoStock.DISPONIBLE;
    }
  }

  normalizeOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }

  /* Modales  */
  mostrarModalHistorial(item: PrecioView) {
    this.logger.debug('Mostrando modal de historial de precios...', item);
    this.precioSeleccionado = item;
    this.modalHistorial = true;
  }

  cerrarModalHistorial() {
    this.logger.debug('Cerrando modal de historial de precios...');
    this.modalHistorial = false;
    this.precioSeleccionado = null;
  }

  mostrarModalAsignacionPrecio(item: PrecioView) {
    this.logger.debug('Mostrando modal de asignacion de precio...', item);
    this.vinoSeleccionado = item;
    this.modalAsignacionPrecio = true;
  }

  cerrarModalAsignacionPrecio() {
    this.logger.debug('Cerrando modal de asignacion de precio...');
    this.modalAsignacionPrecio = false;
    this.vinoSeleccionado = null;

    // Recargar precios
    this.cargarPrecios();
  }
}
