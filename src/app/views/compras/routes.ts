import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Compras',
    },
    children: [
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
        path: 'consultar-compra',
        loadComponent: () =>
          import('./consultar-compra/consultar-compra.component').then(
            (m) => m.ConsultarCompraComponent,
          ),
        data: {
          title: 'Consultar compra',
        },
      },
      {
        path: 'carrito-compra',
        loadComponent: () =>
          import('./carrito-compra/carrito-compra.component').then(
            (m) => m.CarritoCompraComponent,
          ),
        data: {
          title: 'Carrito de compra',
        },
      },
    ],
  },
];
