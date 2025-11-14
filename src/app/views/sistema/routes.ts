import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Sistema',
    },
    children: [
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./usuario/usuario.component').then((m) => m.UsuarioComponent),
        data: {
          title: 'Usuarios',
        },
      },
    ],
  },
];
