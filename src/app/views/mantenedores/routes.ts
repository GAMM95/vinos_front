import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Mantenedores',
    },
    children: [
      {
        path: 'categorias',
        loadComponent: () =>
          import('./categoria/categoria.component').then(
            (m) => m.CategoriaComponent
          ),
        data: {
          title: 'Categorias',
        },
      },
      {
        path:'proveedores',
        loadComponent: () =>
          import('./proveedor/proveedor.component').then(
            (m) => m.ProveedorComponent
          ),
        data: {
          title: 'Proveedores',
        },
      }
    ],
  },
];
