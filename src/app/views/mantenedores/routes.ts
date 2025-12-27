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
        path: 'proveedores',
        loadComponent: () =>
          import('./proveedor/proveedor.component').then(
            (m) => m.ProveedorComponent
          ),
        data: {
          title: 'Proveedores',
        },
      },
      {
        path: 'presentacion-de-vinos',
        loadComponent: () =>
          import('./presentacion/presentacion.component').then(
            (m) => m.PresentacionComponent
          ),
        data: {
          title: 'Presentacion de vinos',
        },
      },
      {
        path: 'vinos',
        loadComponent: () =>
          import('./vino/vino.component').then(
            (m) => m.VinoComponent
          ),
        data: {
          title: 'Vinos',
        },
      },
      {
        path: 'sucursales',
        loadComponent: () =>
          import('./sucursales/sucursales.component').then(
            (m) => m.SucursalesComponent
          ),
        data: {
          title: 'Sucursales',
        },
      },
    ],
  },
];
