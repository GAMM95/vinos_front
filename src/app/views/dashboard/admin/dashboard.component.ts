import { Component, inject } from '@angular/core';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { IChartProps } from '../dashboard-charts-data';
import { DashboardChartAdminBuilder } from "./dashboard-chart-admin.builder";
import { DashboardAdmin } from '../../../models/Dashboard';
import { CommonModule } from '@angular/common';
import { CardBodyComponent, CardComponent, ColComponent, RowComponent } from '@coreui/angular';
import { ChartjsModule } from '@coreui/angular-chartjs';
import { IconDirective } from '@coreui/icons-angular';

import {
  BalanceGlobalDTO,
  LitrosVendidosTotalDTO,
  StockLitrosAlmacenDTO
} from '../../../models/dto/dashboard/dashboard-admin.dto';

import { map, shareReplay, Observable, BehaviorSubject, switchMap, startWith } from 'rxjs';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    ChartjsModule,
    IconDirective
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {

  // UI
  today: Date = new Date();
  rangoFechas: string = '';

  // Services
  private dashboardService = inject(DashboardService);
  private websocketService = inject(WebsocketService);

  // 🔁 Trigger reactivo
  private refresh$ = new BehaviorSubject<void>(undefined);

  // ⚠️ STREAM PRINCIPAL (definido una sola vez correctamente)
  dashboard$: Observable<DashboardAdmin | null> =
    this.websocketService.refreshDashboard$.pipe(
      startWith(void 0),
      switchMap(() => this.dashboardService.obtenerDashboardAdmin()),
      shareReplay(1)
    );
  // Data
  stockADistribuir$!: Observable<StockLitrosAlmacenDTO | null>;
  litrosVendidos$!: Observable<LitrosVendidosTotalDTO | null>;
  balanceGlobal$!: Observable<BalanceGlobalDTO | null>;

  // Charts
  public stockTotalLitrosSucursalChart$!: Observable<IChartProps>;
  public stockVinosSucursalCharts$!: Observable<{ sucursal: string; chart: IChartProps }[]>;
  public movimientosChart$!: Observable<IChartProps>;
  public balanceNetoChart$!: Observable<IChartProps>;

  constructor() {
    // 🔌 Conexión WebSocket
    this.websocketService.connect();
    // Inicializar streams primero
    this.initStreams();
  }

  // Dashboard
  private initStreams() {

    // KPIs
    this.stockADistribuir$ = this.dashboard$.pipe(
      map((data) => data?.stockLitrosAlmacen ?? null)
    );

    this.litrosVendidos$ = this.dashboard$.pipe(
      map((data) => data?.litrosVendidos ?? null)
    );

    // Graficas
    this.stockTotalLitrosSucursalChart$ = this.dashboard$.pipe(
      map((data) =>
        data
          ? DashboardChartAdminBuilder.buildStockTotalLitrosSucursal(data.stockLitrosSucursal)
          : this.emptyChart('doughnut')
      )
    );

    this.stockVinosSucursalCharts$ = this.dashboard$.pipe(
      map((data) =>
        data
          ? DashboardChartAdminBuilder.buildStockVinosPorSucursal(data.stockVinoSucursal)
          : []
      )
    );

    this.movimientosChart$ = this.dashboard$.pipe(
      map((data) =>
        data
          ? DashboardChartAdminBuilder.buildMovimientosChart(
            data.cantidadComprasMensual,
            data.cantidadVentasMensual
          )
          : this.emptyChart('bar')
      )
    );

    this.balanceNetoChart$ = this.dashboard$.pipe(
      map((data) =>
        data
          ? DashboardChartAdminBuilder.buildBalanceNetoChart(data.balanceNetoDiario)
          : this.emptyChart('line')
      )
    );

    this.balanceGlobal$ = this.dashboard$.pipe(
      map((data) => data?.balanceGlobal ?? null)
    );
  }

  // Helper
  private emptyChart(type: any): IChartProps {
    return {
      type,
      data: {
        labels: [],
        datasets: []
      },
      options: {}
    };
  }
}