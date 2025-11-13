// import { Routes } from '@angular/router';
// import { AuthGuard } from './auth/guards/auth-guard';
// import { LoginGuard } from './auth/guards/login-guard';

// export const routes: Routes = [
//   {
//     path: '',
//     redirectTo: 'login',
//     pathMatch: 'full',
//   },
//   {
//     path: '',
//     loadComponent: () =>
//       import('./layout').then((m) => m.DefaultLayoutComponent),
//     canActivate: [AuthGuard],
//     data: { title: 'Home' },
//     children: [
//       {
//         path: 'dashboard',
//         loadChildren: () =>
//           import('./views/dashboard/routes').then((m) => m.routes),
//       },
//       {
//         path: 'theme',
//         loadChildren: () =>
//           import('./views/theme/routes').then((m) => m.routes),
//       },
//       {
//         path: 'base',
//         loadChildren: () => import('./views/base/routes').then((m) => m.routes),
//       },
//       {
//         path: 'buttons',
//         loadChildren: () =>
//           import('./views/buttons/routes').then((m) => m.routes),
//       },
//       {
//         path: 'forms',
//         loadChildren: () =>
//           import('./views/forms/routes').then((m) => m.routes),
//       },
//       {
//         path: 'icons',
//         loadChildren: () =>
//           import('./views/icons/routes').then((m) => m.routes),
//       },
//       {
//         path: 'notifications',
//         loadChildren: () =>
//           import('./views/notifications/routes').then((m) => m.routes),
//       },
//       {
//         path: 'widgets',
//         loadChildren: () =>
//           import('./views/widgets/routes').then((m) => m.routes),
//       },
//       {
//         path: 'charts',
//         loadChildren: () =>
//           import('./views/charts/routes').then((m) => m.routes),
//       },
//       {
//         path: 'pages',
//         loadChildren: () =>
//           import('./views/pages/routes').then((m) => m.routes),
//       },
//     ],
//   },
//   {
//     path: '404',
//     loadComponent: () =>
//       import('./views/pages/page404/page404.component').then(
//         (m) => m.Page404Component
//       ),
//     data: {
//       title: 'Page 404',
//     },
//   },
//   {
//     path: '500',
//     loadComponent: () =>
//       import('./views/pages/page500/page500.component').then(
//         (m) => m.Page500Component
//       ),
//     data: {
//       title: 'Page 500',
//     },
//   },
//   {
//     path: 'login',
//     loadComponent: () =>
//       import('./auth/pages/login/login.component').then(
//         (m) => m.LoginComponent
//       ),
//     canActivate: [LoginGuard],
//     data: {
//       title: 'Login Page',
//     },
//   },
//   {
//     path: 'register',
//     loadComponent: () =>
//       import('./auth/pages/register/register.component').then(
//         (m) => m.RegisterComponent
//       ),
//       canActivate: [LoginGuard],
//     data: {
//       title: 'Register Page',
//     },
//   },
//   { path: '**', redirectTo: 'dashboard' },
// ];
import { Routes } from '@angular/router';
import { AuthGuard } from './auth/guards/auth-guard';
import { authRoutes } from './auth/auth.routes';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full',
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout').then((m) => m.DefaultLayoutComponent),
    canActivate: [AuthGuard],
    data: { title: 'Home' },
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./views/dashboard/routes').then((m) => m.routes),
      },
      {
        path: 'theme',
        loadChildren: () =>
          import('./views/theme/routes').then((m) => m.routes),
      },
      {
        path: 'base',
        loadChildren: () =>
          import('./views/base/routes').then((m) => m.routes),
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
    path: 'auth',
    children: authRoutes, // <-- Aquí se agregan las rutas de autenticación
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
