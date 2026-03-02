import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Caja',
    },
    children: [
      {
        path: '',
        redirectTo: 'abrir-caja',
        pathMatch: 'full',
      },
      {
        path: 'abrir-caja',
        loadComponent: () =>
          import('./abrir-caja/abrir-caja.component').then((m) => m.AbrirCajaComponent),
        data: {
          title: 'Abrir caja',
        },
      },
      {
        path: 'consultar-caja',
        loadComponent: () =>
          import('./consultar-cajas/consultar-cajas.component').then(
            (m) => m.ConsultarCajasComponent,
          ),
        data: {
          title: 'Consultar caja',
        },
      },
      {
        path: 'mis-cajas',
        loadComponent: () =>
          import('./mis-cajas/mis-cajas.component').then(
            (m) => m.MisCajasComponent,
          ),
        data: {
          title: 'Mis cajas',
        },
      },
    ],
  },
];