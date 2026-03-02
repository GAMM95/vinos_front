import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Detalles',
    },
    children: [
      {
        path: '',
        redirectTo: 'consultar-balance',
        pathMatch: 'full',
      },
      {
        path: 'consultar-balance',
        loadComponent: () =>
          import('./balance/consultar-balance/consultar-balance.component').then(
            (m) => m.ConsultarBalanceComponent,
          ),
        data: {
          title: 'Consultar balance',
        },
      },
      {
        path: 'consultar-movimientos',
        loadComponent: () =>
          import('./movimientos/consultar-movimientos/consultar-movimientos.component').then(
            (m) => m.ConsultarMovimientosComponent,
          ),
        data: {
          title: 'Consultar movimientos',
        },
      },
      {
        path: 'mis-movimientos',
        loadComponent: () =>
          import('./movimientos/mis-movimientos/mis-movimientos.component').then(
            (m) => m.MisMovimientosComponent,
          ),
        data: {
          title: 'Mis movimientos',
        },
      },
    ],
  },
];