import { BalanceNetoMensualUserDTO, CantidadComprasAnualUserDTO, CantidadVentasAnualUserDTO, IngresoVentasAnualUserDTO, InversionComprasAnualUserDTO, StockUserDTO } from "../../../models/dto/dashboard/dashboard-user.dto";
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

  // 📊 MOVIMIENTOS (BAR)
  static buildMovimientosChart(
    cantCompras: CantidadComprasAnualUserDTO[],
    cantVentas: CantidadVentasAnualUserDTO[]
  ): IChartProps {

    const allMonths = Array.from(new Set([
      ...cantCompras.map(c => c.mes),
      ...cantVentas.map(v => v.mes),
    ])).sort();

    const labels = allMonths.map(m => {
      const [year, month] = m.split('-').map(Number);
      const date = new Date(year, month - 1, 1);

      return date.toLocaleDateString('es-PE', {
        month: 'short',
        year: '2-digit'
      });
    });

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
            data: allMonths.map(m => mapCompras.get(m) ?? 0),
          },
          {
            label: 'Ventas',
            data: allMonths.map(m => mapVentas.get(m) ?? 0),
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top'
          },
          tooltip: {
            mode: 'index',
            intersect: false
          }
        },

        interaction: {
          mode: 'index',
          intersect: false
        },

        scales: {
          x: {
            stacked: false,
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            grid: {
            },
            ticks: {
              precision: 0
            }
          }
        }
      }
    };
  }

  // 📈 STOCK (DONA)
  static buildStockPieChart(stock: StockUserDTO[]): IChartProps {

    // 🔴 Caso sin datos
    if (!stock || stock.length === 0) {
      return this.emptyDoughnutChart('Sin stock');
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
                return `Stock: ${value} L (${percentage}%)`;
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
  static buildBalanceNetoChart(balance: BalanceNetoMensualUserDTO[]): IChartProps {
    const labels = this.buildLabels(balance);
    const data = balance.map(b => b.balanceNeto);
    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Balance Neto',
            data,
            borderColor: '#727ebd',
            backgroundColor: 'rgba(30, 104, 138, 0.12)',
            fill: {
              target: 'origin'
            },

            tension: 0.4,
            pointRadius: 3,
            pointHoverRadius: 5,
            borderWidth: 2
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: false // elimina la leyenda
          },
          tooltip: {
            callbacks: {
              label: (ctx: any) => `S/ ${ctx.parsed.y.toFixed(2)}`
            }
          }
        },

        scales: {
          x: {
            display: false, // sin fechas
            grid: { display: false }
          },
          y: {
            display: true,
            beginAtZero: true,

            grid: {
              drawTicks: false,
              color: (ctx: any) =>
                ctx.tick.value === 0 ? '#000' : 'transparent',
              lineWidth: (ctx: any) =>
                ctx.tick.value === 0 ? 2 : 1
            },

            ticks: {
              callback: (value: any) => {
                return value === 0 ? '0' : ''; // solo muestra el 0 del eje y
              }
            }
          }
        }
      }
    };
  }

  // Grafico para representar la dona sin datos
  private static emptyDoughnutChart(message: string = 'Sin datos'): IChartProps {
    return {
      type: 'doughnut',
      data: {
        labels: [message],
        datasets: [
          {
            data: [1],
            backgroundColor: ['#e0e0e0'],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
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
}
