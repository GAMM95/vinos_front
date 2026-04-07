import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardService } from '../../../services/dashboard/dashboard.service';
import { DashboardUser } from '../../../models/Dashboard';
import { IChartProps } from '../dashboard-charts-data';

import {
  RowComponent,
  ColComponent,
  CardComponent,
  CardBodyComponent,
} from '@coreui/angular';

import { ChartjsModule } from '@coreui/angular-chartjs';
import { IconDirective } from '@coreui/icons-angular';

import { DashboardChartUserBuilder } from './dashboard-chart-user.builder';
import { BehaviorSubject, Observable, switchMap, map, shareReplay, startWith } from 'rxjs';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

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
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {

  // 📅 UI
  today: Date = new Date();
  rangoFechas: string = '';

  // Services
  private dashboardService = inject(DashboardService);
  private websocketService = inject(WebsocketService);

  // 🔁 trigger manual (opcional)
  private refresh$ = new BehaviorSubject<void>(undefined);

  // 🔌 conectar socket (IMPORTANTE)
  constructor() {
    this.websocketService.connect();

    // 👇 debug opcional
    this.websocketService.refreshDashboard$.subscribe(() => {
      console.log('📡 Evento WebSocket recibido en USER');
    });
  }

  // 📦 stream principal + websocket trigger
  dashboard$: Observable<DashboardUser | null> = this.websocketService.refreshDashboard$.pipe(
    startWith(void 0),
    switchMap(() => this.dashboardService.obtenerDashboardUser()),
    shareReplay(1)
  );

  // 📊 KPIs derivados
  totalStock$ = this.dashboard$.pipe(
    map(d => d?.stock?.[0]?.totalLitros ?? 0)
  );

  vinoMasVendido$ = this.dashboard$.pipe(
    map(d => d?.vinoMasVendido ?? null)
  );

  ingresoVentasMesActual$ = this.dashboard$.pipe(
    map(d => d?.ingresoVentasAnuales?.at(-1)?.totalRecaudado ?? 0)
  );

  montoInvertidoMesActual$ = this.dashboard$.pipe(
    map(d => d?.inversionComprasAnuales?.at(-1)?.totalRecaudado ?? 0)
  );

  gananciaMesActual$ = this.dashboard$.pipe(
    map(d => {
      const ingreso = d?.ingresoVentasAnuales?.at(-1)?.totalRecaudado ?? 0;
      const inversion = d?.inversionComprasAnuales?.at(-1)?.totalRecaudado ?? 0;
      return ingreso - inversion;
    })
  );

  // 📊 Charts
  stockChart$ = this.dashboard$.pipe(
    map(d =>
      d ? DashboardChartUserBuilder.buildStockPieChart(d.stock) : this.emptyChart('doughnut')
    )
  );

  movimientosChart$ = this.dashboard$.pipe(
    map(d =>
      d
        ? DashboardChartUserBuilder.buildMovimientosChart(
          d.ingresoVentasAnuales,
          d.cantidadComprasAnuales,
          d.cantidadVentasAnuales
        )
        : this.emptyChart('bar')
    )
  );

  montoRecaudadoChart$ = this.dashboard$.pipe(
    map(d =>
      d
        ? DashboardChartUserBuilder.buildIngresosChart(d.ingresoVentasAnuales)
        : this.emptyChart('line')
    )
  );

  inversionMensualChart$ = this.dashboard$.pipe(
    map(d =>
      d
        ? DashboardChartUserBuilder.buildInversionChart(d.inversionComprasAnuales)
        : this.emptyChart('bar')
    )
  );

  gananciaNetaChart$ = this.dashboard$.pipe(
    map(d =>
      d
        ? DashboardChartUserBuilder.buildGananciaNetaChart(d.ingresoVentasAnuales)
        : this.emptyChart('line')
    )
  );

  ngOnInit(): void {
    this.generarRangoFechas();
  }

  // 📅 UI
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

  refrescar(): void {
    this.refresh$.next();
  }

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