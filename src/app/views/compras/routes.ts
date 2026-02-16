import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Logística',
    },
    children: [
      {
        path: '',
        redirectTo: 'registrar-compra',
        pathMatch: 'full',
      },
      {
        path: 'registrar-compra',
        loadComponent: () =>
          import('./registrar-compra/registrar-compra.component').then(
            (m) => m.RegistrarCompraComponent,
          ),
        data: {
          title: 'Registrar compra',
        },
      },
      {
        path: 'mis-compras',
        loadComponent: () =>
          import('./mis-compras/mis-compras.component').then(
            (m) => m.MisComprasComponent,
          ),
          data: {
            title: 'Mis compras',
          },
      },
      {
        path: 'consultar-compra',
        loadComponent: () =>
          import('./consultar-compra/consultar-compra.component').then(
            (m) => m.ConsultarCompraComponent,
          ),
        data: {
          title: 'Consultar compras',
        },
      },
      {
        path: 'carrito-compra',
        loadComponent: () =>
          import('./carrito-compra/carrito-compra.component').then(
            (m) => m.CarritoCompraComponent,
          ),
        data: {
          title: 'Carrito de compras',
        },
      },
    ],
  },
];
