import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IChartProps } from '../dashboard-charts-data';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import {
  RowComponent,
  ColComponent,
  CardComponent,
  CardBodyComponent,
} from '@coreui/angular';
import { ChartjsModule } from '@coreui/angular-chartjs';

import { DashboardChartUserBuilder } from './dashboard-chart-user.builder';
import { WidgetsDropdownComponent } from '../../widgets/widgets-dropdown/widgets-dropdown.component';
import { IconDirective } from '@coreui/icons-angular';
import { DashboardUser } from '../../../models/Dashboard';
import { VinoMasVendidoUserDTO } from '../../../models/dto/dashboard/dashboard-user.dto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    IconDirective,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    ChartjsModule,
    // WidgetsDropdownComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent implements OnInit {

  // 📅 UI
  today: Date = new Date();
  rangoFechas: string = '';

  // 📦 DATA
  public dashboard: DashboardUser | null = null;
  public totalStock: number = 0;
  public vinoMasVendido: VinoMasVendidoUserDTO | null = null;

  // 💰 KPIs
  public ingresoVentasMesActual: number = 0;
  public montoInvertidoMesActual: number = 0;
  public gananciaMesActual: number = 0;

  // 📊 CHARTS
  private dashboardService = inject(DashboardService);

  public movimientosChart: IChartProps = { type: 'bar' };
  public stockChart: IChartProps = { type: 'doughnut' };
  public montoRecaudadoChart: IChartProps = { type: 'line' };
  public inversionMensualChart: IChartProps = { type: 'bar' };
  public gananciaNetaChart: IChartProps = { type: 'line' };

  // 🚀 INIT
  ngOnInit(): void {
    this.generarRangoFechas();
    this.cargarDashboardUser();
  }

  // =============================
  // 📅 RANGO VISUAL (solo UI)
  // =============================
  generarRangoFechas(): void {
    const hoy = new Date();
    const inicio = new Date(hoy);
    inicio.setFullYear(hoy.getFullYear() - 1);

    const formato: Intl.DateTimeFormatOptions = {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    };

    this.rangoFechas = `${inicio.toLocaleDateString('es-PE', formato)} - ${hoy.toLocaleDateString('es-PE', formato)}`;
  }

  // =============================
  // 📊 LOAD DASHBOARD
  // =============================
  cargarDashboardUser(): void {
    this.dashboardService.obtenerDashboardUser().subscribe((data: DashboardUser | null) => {
      if (!data) return;

      // 🔹 Base
      this.dashboard = data;
      this.vinoMasVendido = data.vinoMasVendido;
      this.totalStock = data.stock?.[0]?.totalLitros ?? 0;

      // =============================
      // 📊 CHARTS
      // =============================
      this.montoRecaudadoChart =
        DashboardChartUserBuilder.buildIngresosChart(data.ingresoVentasAnuales);

      this.movimientosChart =
        DashboardChartUserBuilder.buildMovimientosChart(
          data.ingresoVentasAnuales,
          data.cantidadComprasAnuales,
          data.cantidadVentasAnuales
        );

      this.stockChart =
        DashboardChartUserBuilder.buildStockPieChart(data.stock);

      this.inversionMensualChart =
        DashboardChartUserBuilder.buildInversionChart(data.inversionComprasAnuales);

      // =============================
      // 💰 KPIs (SIN lógica compleja)
      // =============================
      this.ingresoVentasMesActual =
        data.ingresoVentasAnuales?.at(-1)?.totalRecaudado ?? 0;

      this.montoInvertidoMesActual =
        data.inversionComprasAnuales?.at(-1)?.totalRecaudado ?? 0;

      this.gananciaMesActual =
        this.ingresoVentasMesActual - this.montoInvertidoMesActual;
    });
  }
}