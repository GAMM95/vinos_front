import { BalanceNetoDTO, CantidadComprasMensualDTO, CantidadVentasMensualDTO, StockTotalLitrosSucursalDTO, StockVinoSucursal } from "../../../models/dto/dashboard/dashboard-admin.dto";
import { IChartProps } from "../dashboard-charts-data";

export class DashboardChartAdminBuilder {

  /* Stock de cada sucursal */
  // static buildStockTotalLitrosSucursal(stock: StockTotalLitrosSucursalDTO[]): IChartProps {
  //   const labels = stock.map(s => s.sucursal);

  //   const colors = stock.map((_, i) =>
  //     `hsl(${(i * 35) % 360}, 50%, 70%)`
  //   );

  //   return {
  //     type: 'doughnut',
  //     data: {
  //       labels,
  //       datasets: [
  //         {
  //           data: stock.map(s => s.stockLitros),
  //           backgroundColor: colors
  //         }
  //       ]
  //     },
  //     options: {
  //       responsive: true,
  //       maintainAspectRatio: false,
  //       plugins: {
  //         legend: {
  //           display: true,
  //           position: 'bottom'
  //         },
  //         tooltip: {
  //           callbacks: {
  //             label: (ctx: any) => {
  //               const total = ctx.dataset.data.reduce((a: number, b: number) => a + b, 0);
  //               const value = ctx.parsed;
  //               const percentage = ((value / total) * 100).toFixed(1);
  //               return `Stock: ${value} L (${percentage}%)`;
  //             }
  //           }
  //         }
  //       }
  //     }
  //   };
  // }
  static buildStockTotalLitrosSucursal(stock: StockTotalLitrosSucursalDTO[]): IChartProps {

    if (!stock || stock.length === 0) {
      return this.emptyDoughnutChart('Sin stock');
    }

    const labels = stock.map(s => s.sucursal);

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

  // Stock vinos por sucursal 
  static buildStockVinosPorSucursal(data: StockVinoSucursal[]): {
    sucursal: string;
    chart: IChartProps;
  }[] {

    const grouped = data.reduce((acc, item) => {
      if (!acc[item.sucursal]) {
        acc[item.sucursal] = [];
      }
      acc[item.sucursal].push(item);
      return acc;
    }, {} as Record<string, StockVinoSucursal[]>);

    const pastelPalette = [
      '#A8DADC',
      '#FFDDD2',
      '#E2F0CB',
      '#FFD6A5',
      '#BDB2FF',
      '#FFC8DD'
    ];

    return Object.entries(grouped).map(([sucursal, vinos]) => {

      const vinosFiltrados = vinos
        .filter(v => v.stockLitros > 0)
        .sort((a, b) => b.stockLitros - a.stockLitros);

      const colors = vinosFiltrados.map((_, i) =>
        pastelPalette[i % pastelPalette.length]
      );

      return {
        sucursal,
        chart: {
          type: 'bar',
          data: {
            labels: vinosFiltrados.map(v => v.nombreVino),
            datasets: [
              {
                data: vinosFiltrados.map(v => v.stockLitros),
                backgroundColor: colors,
                borderRadius: 8,
                borderSkipped: false
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
              legend: { display: false },

              tooltip: {
                callbacks: {
                  label: (ctx: any) => {
                    const vino = vinosFiltrados[ctx.dataIndex];
                    const value = ctx.parsed.y;
                    return `Stock: ${value} litros`;
                  }
                }
              }
            },

            scales: {
              x: {
                grid: {
                  display: false
                }
              },
              y: {
                beginAtZero: true,

                ticks: {
                  callback: (tickValue: string | number) => {
                    const value = Number(tickValue);
                    return `${value} L`;
                  }
                },

                grid: {
                  color: 'rgba(0,0,0,0.05)'
                }
              }
            }
          }
        }
      };
    });
  }

  /* Cantidad de ventas y compras en los utlimos 12 meses */
  static buildMovimientosChart(
    cantCompras: CantidadComprasMensualDTO[],
    cantVentas: CantidadVentasMensualDTO[]
  ): IChartProps {

    const labels = cantVentas.map(v => {
      const [year, month, day] = v.mes.split('-').map(Number);
      const date = new Date(year, month - 1, day);

      return date.toLocaleDateString('es-PE', {
        month: 'short',
        year: '2-digit'
      });
    });

    const mapCompras = new Map(
      cantCompras.map(c => [c.mes, c.cantidadCompras])
    );

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Compras',
            data: cantVentas.map(v => mapCompras.get(v.mes) ?? 0),
            backgroundColor: 'rgba(255, 99, 132, 0.5)'
          },
          {
            label: 'Ventas',
            data: cantVentas.map(v => v.cantidadVentas),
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
          x: { grid: { display: false } },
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


  /* Balance Neto */
  static buildBalanceNetoChart(balance: BalanceNetoDTO[]): IChartProps {

    const labels = balance.map(b => {
      const [year, month, day] = b.dia.split('-').map(Number);
      const date = new Date(year, month - 1, day);

      return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short'
      });
    });

    return {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Ventas',
            data: balance.map(b => b.ventasNetas ?? 0),
            borderColor: 'rgba(54, 162, 235, 1)',
            backgroundColor: 'rgba(54, 162, 235, 0.2)',
            tension: 0.3
          },
          {
            label: 'Compras',
            data: balance.map(b => b.comprasNetas ?? 0),
            borderColor: 'rgba(255, 99, 132, 1)',
            backgroundColor: 'rgba(255, 99, 132, 0.2)',
            tension: 0.3
          },
          {
            label: 'Balance Neto',
            data: balance.map(b => b.balanceNeto ?? 0),
            borderColor: 'rgba(75, 192, 192, 1)',
            backgroundColor: 'rgba(75, 192, 192, 0.2)',
            borderDash: [5, 5],
            fill: true,
            tension: 0.3
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,

        plugins: {
          legend: {
            display: true
          },
          tooltip: {
            callbacks: {
              label: (ctx: any) => {
                return `S/. ${ctx.dataset.label}: ${ctx.parsed.y}`;
              }
            }
          }
        },

        scales: {
          x: {
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: {
              callback: (value: string | number) => {
                const num = Number(value);
                return `S/. ${num}`;
              }
            }
          }
        }
      }
    };
  }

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
