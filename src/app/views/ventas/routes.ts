import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Ventas',
    },
    children: [
      {
        path: '',
        redirectTo: 'registrar-venta',
        pathMatch: 'full'
      },
      {
        path: 'registrar-venta',
        loadComponent: () =>
          import('./registrar-venta/registrar-venta.component').then(c => c.RegistrarVentaComponent),
        data: {
          title: 'Registrar venta',
        }
      },
      {
        path: 'consultar-ventas',
        loadComponent: () =>
          import('./consultar-ventas/consultar-ventas.component').then(c => c.ConsultarVentasComponent),
        data: {
          title: 'Consultar ventas',
        }
      },
      {
        path: 'mis-ventas',
        loadComponent: () =>
          import('./mis-ventas/mis-ventas.component').then(c => c.MisVentasComponent),
        data: {
          title: 'Mis ventas',
        }
      },
      {
        path: 'establecer-precios',
        loadComponent: () =>
          import('./establecer-precios/establecer-precios.component').then(c => c.EstablecerPreciosComponent),
        data: {
          title: 'Establecer precios',
        }
      }
    ]
  }
];