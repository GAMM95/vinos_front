import { Injectable } from '@angular/core';
import {
  ChartData,
  ChartDataset,
  ChartOptions,
  ChartType
} from 'chart.js';

export interface IChartProps {
  data?: ChartData<'line'>;
  options?: ChartOptions<'line'>;
  type: ChartType;

  Data1?: number[];

  [propName: string]: any;
}

@Injectable({
  providedIn: 'any'
})
export class DashboardChartsData {

  constructor() {
    this.initMainChart();
  }

  public mainChart: IChartProps = {
    type: 'line',
    Data1: []
  };

  random(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1) + min);
  }

  initMainChart(period: string = 'Month') {

    const elements = period === 'Month' ? 12 : 28;

    this.mainChart.Data1 = [];

    // generar datos
    for (let i = 0; i < elements; i++) {
      this.mainChart.Data1.push(this.random(50, 240));
    }

    // labels invisibles
    const labels = Array.from({ length: elements }, () => '');

    // 🔥 SOLO UNA LÍNEA
    const datasets: ChartDataset<'line'>[] = [
      {
        data: this.mainChart.Data1,

        borderColor: '#321fdb',
        borderWidth: 3,

        fill: true,
        backgroundColor: 'rgba(50, 31, 219, 0.1)',

        tension: 0.5,

        pointRadius: 0,
        pointHoverRadius: 4
      }
    ];

    // 🔥 OPCIONES LIMPIAS
    const options: ChartOptions<'line'> = {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          enabled: false
        }
      },

      scales: {
        x: {
          display: false,
          grid: { display: false }
        },
        y: {
          display: false,
          grid: { display: false }
        }
      }
    };

    this.mainChart.data = {
      labels,
      datasets
    };

    this.mainChart.options = options;

    // 🔥 fuerza refresh Angular
    this.mainChart = { ...this.mainChart };
  }
}