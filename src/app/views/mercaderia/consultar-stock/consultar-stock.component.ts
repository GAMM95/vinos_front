import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { StockService } from '../../../services/logistica/stock/stock.service';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  CardHeaderComponent,
  ColComponent,
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  RowComponent,
} from '@coreui/angular';
import { StockView } from '../../../models/dto/views/StockView';
import { FormDetalleStockComponent } from './form-detalle-stock/form-detalle-stock.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { DashboardChartAdminBuilder } from '../../dashboard/admin/dashboard-chart-admin.builder';
import { ChartjsModule } from '@coreui/angular-chartjs';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { Subject, takeUntil, map, Observable } from 'rxjs';

@Component({
  selector: 'app-consultar-stock',
  standalone: true,
  imports: [
    CommonModule,
    DataStatePanelComponent,
    ChartjsModule,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    ColComponent,
    RowComponent,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    FormDetalleStockComponent,
    ButtonDirective,
    LoadingSpinnerComponent,
    EmptyResultsComponent
  ],
  templateUrl: './consultar-stock.component.html',
  styleUrls: ['./consultar-stock.component.scss'],
})
export class ConsultarStockComponent implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  // UI state
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Modal
  modalDetalleStock = false;
  sucursalSeleccionada: StockView | null = null;

  // Data
  sucursales: StockView[] = [];

  // Loading
  sucursalLoading: { [idSucursal: number]: boolean } = {};
  stockVinosSucursalCharts$!: Observable<any[]>;

  // Graficas
  chartsMap: Map<string, any> = new Map();
  chartsLoadingMap: { [key: string]: boolean } = {};

  /* Constructor */
  constructor(
    private stockService: StockService,
    private logger: LoggerService,
    private notify: NotificationService,
    private dashboardService: DashboardService
  ) { }

  /* Inicializar */
  ngOnInit(): void {
    // Inicialmente marcamos todos como loading (opcional)
    this.dashboardService.obtenerDashboardAdmin().pipe(
      map(data => {
        if (!data) return [];

        const charts = DashboardChartAdminBuilder.buildStockVinosPorSucursal(
          data.stockVinoSucursal
        );

        charts.forEach(item => {
          // Guardar chart
          this.chartsMap.set(item.sucursal, item.chart);
          // Marcar como cargado
          this.chartsLoadingMap[item.sucursal] = false;
        });

        return charts;
      })
    ).subscribe();

    this.cargarStock();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /* Cargar stock */
  cargarStock(): void {
    this.loading = true;
    this.errorMessage = null;
    this.logger.info('📦 Cargando stock');

    this.stockService.listarStocks()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: StockView[]) => {
          this.loading = false;

          if (data && data.length) {
            this.sucursales = data;
            this.totalRegistros = data.length;
            this.logger.info('✅ Stock cargado correctamente', this.sucursales);
          } else {
            this.sucursales = [];
            this.totalRegistros = 0;
          }
        },
        error: err => {
          this.loading = false;
          this.errorMessage = 'Error al cargar el stock de sucursales';
          this.logger.error('❌ Error al cargar el stock', err);
        }
      });
  }

  /* Mostrar modal de detalle de stock */
  mostrarModalDetalleStock(sucursal: StockView) {
    this.logger.info('🛒 Mostrando modal de detalle de stock', sucursal);
    this.sucursalSeleccionada = sucursal;
    this.modalDetalleStock = true;
  }

  /* Cerrar modal de detalle de stock */
  cerrarModalDetalleStock(): void {
    this.logger.debug('🔎 Cerrando modal de detalle de stock');
    this.modalDetalleStock = false;
  }

  /* Informacion de stock */
  get infoPanelText(): string {
    if (this.loading) return 'Cargando información de stock por sucursal...';
    if (this.errorMessage) return this.errorMessage;
    if (this.totalRegistros === 0) return 'No hay stock disponible en ninguna sucursal.';
    return 'Consulta los litros totales de vino por sucursal y revisa los detalles de cada una.';
  }
}