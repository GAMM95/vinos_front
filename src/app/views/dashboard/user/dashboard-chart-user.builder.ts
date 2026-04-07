import { CantidadComprasAnualUserDTO, CantidadVentasAnualUserDTO, IngresoVentasAnualUserDTO, InversionComprasAnualUserDTO, StockUserDTO } from "../../../models/dto/dashboard/dashboard-user.dto";
import { IChartProps } from "../dashboard-charts-data";

export class DashboardChartUserBuilder {

  // Labels reutilizables
  static buildLabels(ventas: any[]): string[] {
    return ventas.map(v => {
      const [year, month, day] = v.mes.split('-').map(Number);
      const date = new Date(year, month - 1, day);

      return date.toLocaleDateString('es-PE', {
        month: 'short',
        year: '2-digit'
      });
    });
  }

  // =============================
  // 📊 MOVIMIENTOS (BAR)
  // =============================
  static buildMovimientosChart(
    ventas: IngresoVentasAnualUserDTO[],
    cantCompras: CantidadComprasAnualUserDTO[],
    cantVentas: CantidadVentasAnualUserDTO[]
  ): IChartProps {

    const labels = this.buildLabels(ventas);

    const mapCompras = new Map(
      cantCompras.map(c => [c.mes, c.cantidadCompras])
    );

    const mapVentas = new Map(
      cantVentas.map(v => [v.mes, v.cantidadVentas])
    );

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Compras',
            data: ventas.map(v => mapCompras.get(v.mes) ?? 0),
            backgroundColor: 'rgba(255, 99, 132, 0.5)'
          },
          {
            label: 'Ventas',
            data: ventas.map(v => mapVentas.get(v.mes) ?? 0),
            backgroundColor: 'rgba(54, 162, 235, 0.5)'
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: true }
        },
        scales: {
          x: {
            display: true,
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0
            }
          }
        }
      }
    };
  }

  // =============================
  // 📈 STOCK (DONA)
  // =============================
  static buildStockPieChart(stock: StockUserDTO[]): IChartProps {

    // ✅ caso sin data
    if (!stock || stock.length === 0) {
      return {
        type: 'doughnut',
        data: {
          labels: ['Sin datos'],
          datasets: [
            {
              data: [1],
              backgroundColor: ['#e0e0e0']
            }
          ]
        },
        options: {
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              enabled: false
            }
          }
        }
      };
    }

    const labels = stock.map(s =>
      `${s.nombreVino} - ${s.estado}`
    );

    const colors = stock.map((_, i) =>
      `hsl(${(i * 35) % 360}, 50%, 70%)`
    );

    return {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          {
            data: stock.map(s => s.stockLitros),
            backgroundColor: colors
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: (ctx: any) => {
                const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0);
                const value = ctx.parsed;
                const percentage = ((value / total) * 100).toFixed(1);
                return `${ctx.label}: ${value} L (${percentage}%)`;
              }
            }
          }
        }
      }
    };
  }

  // 📈 INGRESO DE VENTAS(LINE)
  static buildIngresosChart(ventas: IngresoVentasAnualUserDTO[]): IChartProps {
    const labels = this.buildLabels(ventas);

    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Ingresos S/',
            data: ventas.map(v => v.totalRecaudado),

            // estilo tipo widget
            backgroundColor: 'rgba(255,255,255,.2)',
            borderColor: 'rgba(255,255,255,.55)',
            pointBackgroundColor: 'rgba(255,255,255,.55)',
            pointRadius: 0,
            borderWidth: 2,
            tension: 0.4,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: {
          padding: 0
        },
        interaction: {
          mode: 'index',
          intersect: false
        },
        hover: {
          mode: 'index',
          intersect: false
        },
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false,
            callbacks: {
              title: (ctx: any) => ctx[0].label,
              label: (ctx: any) => {
                const value = ctx.parsed.y ?? 0;
                return `Ingresos: S/ ${value.toFixed(2)}`;
              }
            }
          }
        },
        scales: {
          x: {
            display: false,
            grid: {
              display: false,
            }
          },
          y: {
            display: false,
            grid: {
              display: false
            }
          }
        },
        elements: {
          line: {
            borderWidth: 1,
            tension: 0.4
          },
          point: {
            radius: 0
          }
        }
      }
    };
  }

  // 📈 Inversion en compras (BAR)
  static buildInversionChart(compras: InversionComprasAnualUserDTO[]): IChartProps {
    const labels = this.buildLabels(compras);

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Inversion',
            data: compras.map(v => v.totalRecaudado),

            // estilo tipo widget
            backgroundColor: 'rgba(255,255,255,.25)',
            borderColor: 'rgba(255,255,255,.6)',
            borderWidth: 1,
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        layout: {
          padding: 0
        },

        interaction: {
          mode: 'index',
          intersect: false
        },

        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            enabled: true,
            mode: 'index',
            intersect: false,
            callbacks: {
              title: (ctx: any) => ctx[0].label,
              label: (ctx: any) => {
                const value = ctx.parsed.y ?? 0;
                return `Inversión: S/ ${value.toFixed(2)}`;
              }
            }
          }
        },

        // ocultar ejes 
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
      }
    };
  }

  // 📈 Ganancia neta
  static buildGananciaNetaChart(ventas: IngresoVentasAnualUserDTO[]): IChartProps {
    const labels = this.buildLabels(ventas);

    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            data: ventas.map(v => v.totalRecaudado),
            borderColor: 'rgba(255,255,255,.55)',
            pointBackgroundColor: 'rgba(255,255,255,.55)',
            pointRadius: 0,
            borderWidth: 2,
            tension: 0.4,
            fill: true
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            ticks: {
              precision: 0
            }
          }
        },
        elements: {
          line: {
            borderWidth: 1,
            tension: 0.4
          },
          point: {
            radius: 0
          }
        }
      }
    };
  }


  private emptyChart(type: any): IChartProps {
    return {
      type,
      data: {
        labels: ['Sin datos'],
        datasets: [
          {
            data: [1],
            backgroundColor: 'rgba(200,200,200,0.3)'
          }
        ]
      },
      options: {
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false }
        }
      }
    };
  }
}
