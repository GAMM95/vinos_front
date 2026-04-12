import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { StockService } from '../../../services/logistica/stock/stock.service';
import { StockView } from '../../../models/dto/views/StockView';
import { CardBodyComponent, CardComponent, CardHeaderComponent } from '@coreui/angular';
import { LoginService } from '../../../auth/services/login/login.service';
import { ESTADO_STOCK_BADGE_CLASS, ESTADO_STOCK_LABEL, EstadoStock } from '../../../models/enum/estadoStock';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../models/enum/origenVino';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { WebsocketService } from "../../../core/services/websocket/websotcket.service";
import { startWith, Subscription, switchMap, tap } from 'rxjs';
import { Router, RouterLink } from '@angular/router';


@Component({
  selector: 'app-mi-stock',
  standalone: true,
  imports: [
    CommonModule,
    DataStatePanelComponent,
    CardComponent,
    CardBodyComponent,
    CardHeaderComponent,
    EmptyResultsComponent,
    LoadingSpinnerComponent,
    RouterLink
  ],
  templateUrl: './mi-stock.component.html',
  styleUrl: './mi-stock.component.scss',
})
export class MiStockComponent implements OnInit, OnDestroy {

  private websocketService = inject(WebsocketService);
  private subscription?: Subscription;

  // Data
  miStock: StockView[] = [];
  nombreSucursal: string = '';
  // UI state
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Estado de stock
  estadoBadgeClass = ESTADO_STOCK_BADGE_CLASS;
  estadoStockLabel = ESTADO_STOCK_LABEL;

  // Origen de stock
  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private stockService: StockService,
    private loginService: LoginService,
  ) { }

  ngOnInit(): void {
    const usuario = this.loginService.obtenerUsuario();
    this.nombreSucursal = usuario?.sucursal?.nombre ?? '';
    // this.cargarMiStock();
    this.websocketService.connect();
    this.initStream();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  /** 🔥 Stream reactivo — escucha mercaderia$ y recarga automáticamente */
  private initStream(): void {
    this.subscription = this.websocketService.mercaderia$.pipe(
      startWith(null),             // carga inicial sin esperar WS
      tap(() => {
        this.loading = true;
        this.errorMessage = null;
      }),
      switchMap(() => this.stockService.listarMiStock())
    ).subscribe({
      next: (data: StockView[]) => {
        this.miStock = data;
        this.totalRegistros = data.length;
        this.loading = false;
        this.logger.info('✅ Mi stock actualizado', data);
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'No se pudo cargar el stock';
        this.logger.error('❌ Error al cargar mi stock', err);
        this.notify.error(err.error?.message || 'Error inesperado al cargar mi stock');
      }
    });
  }
  
  /** Cargar mi stock */
  cargarMiStock(): void {
    this.loading = true;
    this.errorMessage = null;

    this.logger.info('📦 Cargando mi stock');

    this.stockService.listarMiStock().subscribe({
      next: (data: StockView[]) => {
        this.miStock = data;
        this.totalRegistros = data.length;
        this.logger.info('✅ Mi stock cargado correctamente', data);
        this.loading = false;
      },

      error: (err) => {
        this.logger.error('❌ Error al cargar mi stock', err);
        this.notify.error(err.error?.message || 'Ocurrió un error inesperado al cargar mi stock');
        this.errorMessage = 'No se pudo cargar el stock';
        this.loading = false;
      }
    });
  }

  /** Helpers */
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

  get emptyText(): string {
    if (!this.nombreSucursal) return 'Sin stock disponible';

    return `Actualmente no hay stock disponible en la sucursal ${this.nombreSucursal}. El inventario ha sido distribuido.`;
  }
}