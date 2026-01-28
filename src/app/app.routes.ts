// Rutas del breadcrumb
import { Routes } from '@angular/router';
import { AuthGuard } from './auth/guards/auth-guard';
import { authRoutes } from './auth/auth.routes';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },
  ...authRoutes,
  {
    path: 'recuperar-password',
    loadComponent: () =>
      import('./auth/pages/restore-password/restore-pass.component')
        .then(m => m.RestorePassComponent),
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout').then((m) => m.DefaultLayoutComponent),
    canActivate: [AuthGuard],
    data: { title: 'Inicio' },
    children: [
      // Ruta al dashboard
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./views/dashboard/routes').then((m) => m.routes),
      },

      // Rutas de productos
      {
        path: 'productos',
        loadChildren: () =>
          import('./views/productos/routes').then((m) => m.routes),
      },

      // Rutas de compras
      {
        path: 'compras',
        loadChildren: () =>
          import('./views/compras/routes').then((m) => m.routes),
      },

      // Rutas de mantenedores
      {
        path: 'mantenedores',
        loadChildren: () =>
          import('./views/mantenedores/routes').then((m) => m.routes),
      },

      // Rutas de sistema
      {
        path: 'sistema',
        loadChildren: () =>
          import('./views/sistema/routes').then((m) => m.routes),
      },

      // Otras rutas
      {
        path: 'theme',
        loadChildren: () =>
          import('./views/theme/routes').then((m) => m.routes),
      },
      {
        path: 'base',
        loadChildren: () => import('./views/base/routes').then((m) => m.routes),
      },
      {
        path: 'buttons',
        loadChildren: () =>
          import('./views/buttons/routes').then((m) => m.routes),
      },
      {
        path: 'forms',
        loadChildren: () =>
          import('./views/forms/routes').then((m) => m.routes),
      },
      {
        path: 'icons',
        loadChildren: () =>
          import('./views/icons/routes').then((m) => m.routes),
      },
      {
        path: 'notifications',
        loadChildren: () =>
          import('./views/notifications/routes').then((m) => m.routes),
      },
      {
        path: 'widgets',
        loadChildren: () =>
          import('./views/widgets/routes').then((m) => m.routes),
      },
      {
        path: 'charts',
        loadChildren: () =>
          import('./views/charts/routes').then((m) => m.routes),
      },
      {
        path: 'pages',
        loadChildren: () =>
          import('./views/pages/routes').then((m) => m.routes),
      },
    ],
  },

  {
    path: '404',
    loadComponent: () =>
      import('./views/pages/page404/page404.component').then(
        (m) => m.Page404Component
      ),
    data: { title: 'Page 404' },
  },
  {
    path: '500',
    loadComponent: () =>
      import('./views/pages/page500/page500.component').then(
        (m) => m.Page500Component
      ),
    data: { title: 'Page 500' },
  },
  { path: '**', redirectTo: 'dashboard' },
];
