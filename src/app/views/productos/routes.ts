import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Productos',
    },
    children: [
      {
        path: 'vinos',
        loadComponent: () =>
          import('./vinos/vinos.component').then(
            (m) => m.VinosComponent
          ),
        data: {
          title: 'Vinos',
        },
      },
    ],
  },
];
