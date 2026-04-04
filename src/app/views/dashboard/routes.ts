// import { Routes } from '@angular/router';

// export const routes: Routes = [
//   {
//     path: '',
//     loadComponent: () => import('./user/dashboard.component').then(m => m.DashboardComponent),
//     // loadComponent: () => import('./inicio.component').then(m => m.InicioComponent),
//     data: {
//       title: `Dashboard`
//       // title: $localize`Dashboard`
//     }
//   }
// ];


import { Routes } from '@angular/router';
import { Rol } from '../../models/enum/rol';

export const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full',
      },

      // Dashboard ADMIN
      {
        path: 'admin',
        loadComponent: () =>
          import('./admin/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
        data: {
          title: 'Dashboard',
          roles: [Rol.Administrador],
        },
      },

      // Dashboard VENDEDOR
      {
        path: 'user',
        loadComponent: () =>
          import('./user/dashboard.component').then(
            (m) => m.DashboardComponent
          ),
        data: {
          title: 'Dashboard',
          roles: [Rol.Vendedor],
        },
      },

      // Dashboard INICIO (para redirigir a admin o user según rol)
      {
        path: 'inicio',
        loadComponent: () =>
          import('./dashboardRedirect.component').then(
            (m) => m.DashboardRedirectComponent
          ),
      },

    ],
  },
];