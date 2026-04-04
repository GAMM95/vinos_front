import { Component, inject, OnInit } from '@angular/core';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { IChartProps } from '../dashboard-charts-data';
import { DashboardChartAdminBuilder } from "./dashboard-chart-admin.builder";
import { DashboardAdmin } from '../../../models/Dashboard';
import { CommonModule } from '@angular/common';
import { CardBodyComponent, CardComponent, ColComponent, RowComponent } from '@coreui/angular';
import { ChartjsModule } from '@coreui/angular-chartjs';
import { IconDirective } from '@coreui/icons-angular';
import { LitrosVendidosTotalDTO, StockLitrosAlmacenDTO } from '../../../models/dto/dashboard/dashboard-admin.dto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RowComponent, ColComponent, CardComponent, CardBodyComponent, ChartjsModule, IconDirective],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {

  // UI
  today: Date = new Date();
  rangoFechas: string = '';

  // Data
  stockADistribuir: StockLitrosAlmacenDTO | null = null;
  litrosVendidos: LitrosVendidosTotalDTO | null = null;

  // Charts
  private dashboardService = inject(DashboardService);
  public stockTotalLitrosSucursalChart: IChartProps = { type: 'doughnut' };
  public stockVinosSucursalCharts: { sucursal: string; chart: IChartProps }[] = [];
  public movimientosChart: IChartProps = { type: 'bar' };
  public balanceNetoChart: IChartProps = { type: 'line' };

  ngOnInit(): void {
    this.cargarDashboardAdmin();
  }

  // Dashboard
  cargarDashboardAdmin() {
    this.dashboardService.obtenerDashboardAdmin().subscribe((data: DashboardAdmin | null) => {
      if (!data) return;

      // KPIs
      this.stockADistribuir = data.stockLitrosAlmacen;
      this.litrosVendidos = data.litrosVendidos;

      // Graficas
      this.stockTotalLitrosSucursalChart =
        DashboardChartAdminBuilder.buildStockTotalLitrosSucursal(data.stockLitrosSucursal);

      this.stockVinosSucursalCharts =
        DashboardChartAdminBuilder.buildStockVinosPorSucursal(data.stockVinoSucursal);


      this.movimientosChart =
        DashboardChartAdminBuilder.buildMovimientosChart(
          data.cantidadComprasMensual,
          data.cantidadVentasMensual
        );

      this.balanceNetoChart =
        DashboardChartAdminBuilder.buildBalanceNetoChart(data.balanceNetoDiario);
    });

  }

}
