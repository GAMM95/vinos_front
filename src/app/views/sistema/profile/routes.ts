import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Ajustes',
    },
    children: [
      {
        path: '',
        redirectTo: 'editar-perfil',
        pathMatch: 'full',
      },
      {
        path: 'editar-perfil',
        loadComponent: () =>
          import('./editar-perfil/profile.component').then(
            (m) => m.ProfileComponent
          ),
        data: {
          title: 'Editar perfil',
        },
      },
      {
        path: 'cambiar-contrasena',
        loadComponent: () =>
          import('./cambiar-contrasena/cambiar-contrasena.component').then(
            (m) => m.CambiarContrasenaComponent
          ),
        data: {
          title: 'Cambiar contraseña',
        },
      },
    ],
  },
];
