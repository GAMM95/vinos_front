import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: { title: 'Sistema' },
    children: [
      // Ruta de usuarios
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./usuario/usuario.component').then((m) => m.UsuarioComponent),
        data: {
          title: 'Usuarios',
        },
      },

      // Ruta de perfil
      {
        path: 'ajustes',
        loadChildren: () => import('./profile/routes').then((m) => m.routes),
        data: {
          title: 'Ajustes',
        },
      },
    ],
  },
];
