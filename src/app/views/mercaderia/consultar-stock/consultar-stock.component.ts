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
  TooltipDirective
} from '@coreui/angular';
import { StockView } from '../../../models/dto/views/StockView';
import { FormDetalleStockComponent } from './form-detalle-stock/form-detalle-stock.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { IChartProps } from '../../dashboard/dashboard-charts-data';
import { DashboardChartAdminBuilder } from '../../dashboard/admin/dashboard-chart-admin.builder';
import { ChartjsModule } from '@coreui/angular-chartjs';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { Subject, takeUntil, map } from 'rxjs';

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
    TooltipDirective,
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

  // =========================
  // 🔵 UI STATE (igual que antes)
  // =========================
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // =========================
  // 🔵 MODAL (igual)
  // =========================
  modalDetalleStock = false;
  sucursalSeleccionada: StockView | null = null;

  // =========================
  // 🔵 DATA (igual)
  // =========================
  sucursales: StockView[] = [];

  // =========================
  // 🔵 LOADING POR ITEM (igual)
  // =========================
  sucursalLoading: { [idSucursal: number]: boolean } = {};


  // =========================
  // 🔥 DASHBOARD REACTIVO (nuevo)
  // =========================
  // stockVinosSucursalCharts$ = this.dashboardService.getDashboardAdmin$().pipe(
  //   map(data =>
  //     data
  //       ? DashboardChartAdminBuilder.buildStockVinosPorSucursal(data.stockVinoSucursal)
  //       : []
  //   )
  // );

  constructor(
    private stockService: StockService,
    private logger: LoggerService,
    private notify: NotificationService,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.cargarStock();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // =========================
  // 📦 STOCK (NO SE TOCA)
  // =========================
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

  // =========================
  // 🧾 MODAL (igual)
  // =========================
  mostrarModalDetalleStock(sucursal: StockView) {
    this.logger.info('🛒 Mostrando modal de detalle de stock', sucursal);
    this.sucursalSeleccionada = sucursal;
    this.modalDetalleStock = true;
  }

  cerrarModalDetalleStock(): void {
    this.modalDetalleStock = false;
  }

  // =========================
  // 🧠 UI INFO (igual)
  // =========================
  get infoPanelText(): string {
    if (this.loading) return 'Cargando información de stock por sucursal...';
    if (this.errorMessage) return this.errorMessage;
    if (this.totalRegistros === 0) return 'No hay stock disponible en ninguna sucursal.';
    return 'Consulta los litros totales de vino por sucursal y revisa los detalles de cada una.';
  }
}