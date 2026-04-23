import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Mercadería',
    },
    children: [
      {
        path: '',
        redirectTo: 'consultar-mercaderia',
        pathMatch: 'full',
      },
      {
        path: 'consultar-mercaderia',
        loadComponent: () =>
          import('./consultar-mercaderia/consultar-mercaderia.component').then(
            (m) => m.ConsultarMercaderiaComponent,
          ),
        data: {
          title: 'Consultar mercadería',
        },
      },
      {
        path: 'consultar-reparto',
        loadComponent: () =>
          import('./consultar-reparto/consultar-reparto.component').then(
            (m) => m.ConsultarRepartoComponent,
          ),
        data: {
          title: 'Consultar reparto',
        },
      },
      {
        path: 'consultar-stock',
        loadComponent: () =>
          import('./consultar-stock/consultar-stock.component').then(
            (m) => m.ConsultarStockComponent,
          ),
        data: {
          title: 'Consultar stock',
        },
      },
      {
        path: 'mi-stock',
        loadComponent: () =>
          import('./mi-stock/mi-stock.component').then((m) => m.MiStockComponent),
        data: {
          title: 'Mi stock',
        },
      },
      {
        path: 'distribuir-mercaderia',
        loadComponent: () =>
          import('./distribuir-mercaderia/distribuir-mercaderia.component').then(
            (m) => m.DistribuirMercaderiaComponent,
          ),
        data: {
          title: 'Distribuir mercadería',
        },
      }
    ],
  },
];