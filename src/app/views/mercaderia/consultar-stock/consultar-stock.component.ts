import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { StockService } from '../../../services/logistica/stock/stock.service';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ColComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, RowComponent, TooltipDirective } from '@coreui/angular';
import { StockView } from '../../../models/dto/views/StockView';
import { FormDetalleStockComponent } from './form-detalle-stock/form-detalle-stock.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { IChartProps } from '../../dashboard/dashboard-charts-data';
import { DashboardService } from 'src/app/services/dashboard/dashboard.service';
import { DashboardAdmin } from 'src/app/models/Dashboard';
import { DashboardChartAdminBuilder } from '../../dashboard/admin/dashboard-chart-admin.builder';
import { ChartjsModule } from '@coreui/angular-chartjs';
@Component({
  selector: 'app-consultar-stock',
  standalone: true,
  imports: [
    CommonModule,
    DataStatePanelComponent, ChartjsModule,
    CardComponent, CardHeaderComponent, CardBodyComponent, ColComponent, RowComponent,TooltipDirective,
    ModalComponent, ModalBodyComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective,
    FormDetalleStockComponent,
    ButtonDirective, LoadingSpinnerComponent, EmptyResultsComponent
  ],
  templateUrl: './consultar-stock.component.html',
  styleUrls: ['./consultar-stock.component.scss'],
})
export class ConsultarStockComponent {

  // Ui state global
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Chart
  public stockVinosSucursalCharts: { sucursal: string; chart: IChartProps }[] = [];


  // Modal
  modalDetalleStock = false;
  sucursalSeleccionada: StockView | null = null;

  // Datos
  sucursales: StockView[] = [];

  // Trackeamos loading por sucursal
  sucursalLoading: { [idSucursal: number]: boolean } = {};

  constructor(
    private stockService: StockService,
    private logger: LoggerService,
    private notify: NotificationService,
    private dashboardService: DashboardService
  ) { }

  ngOnInit(): void {
    this.cargarStock();
    this.cargarGrafica();
  }

  // Grafica de litros de vino por cada sucursal
  cargarGrafica() {
    this.dashboardService.obtenerDashboardAdmin().subscribe((data: DashboardAdmin | null) => {
      if (!data) return;
      this.stockVinosSucursalCharts =
        DashboardChartAdminBuilder.buildStockVinosPorSucursal(data.stockVinoSucursal);
    });
  }

  /** Cargar listado de sucursales */
  cargarStock(): void {
    this.loading = true;
    this.errorMessage = null;
    this.logger.info('📦 Cargando stock');

    this.stockService.listarStocks().subscribe({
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

  /** Abrir modal y cargar detalle de sucursal */
  mostrarModalDetalleStock(sucursal: StockView) {
    this.logger.info('🛒 Mostrando modal de detalle de stock', sucursal);
    this.sucursalSeleccionada = sucursal;
    this.modalDetalleStock = true;
  }

  cerrarModalDetalleStock(): void {
    this.modalDetalleStock = false;
  }

  /** Texto dinámico para panel informativo */
  get infoPanelText(): string {
    if (this.loading) return 'Cargando información de stock por sucursal...';
    if (this.errorMessage) return this.errorMessage;
    if (this.totalRegistros === 0) return 'No hay stock disponible en ninguna sucursal.';
    return 'Consulta los litros totales de vino por sucursal y revisa los detalles de cada una.';
  }
}