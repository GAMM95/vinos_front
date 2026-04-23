import { Rol } from '../../models/enum/rol';
import { NavItem } from './nav-Item';

export const navItems: NavItem[] = [
  // Menu inicio
  {
    name: 'Inicio',
    url: '/dashboard/inicio',
    iconComponent: { name: 'cil-speedometer' },
    roles: [Rol.Administrador],
    // badge: {
    //   color: 'info',
    //   text: 'NEW'
    // }
  },
  {
    name: 'Inicio',
    url: '/dashboard/inicio',
    iconComponent: { name: 'cil-speedometer' },
    roles: [Rol.Vendedor],
    // badge: {
    //   color: 'info',
    //   text: 'NEW'
    // }
  },

  // Menu ventas
  {
    title: true,
    name: 'Ventas',
  },
  // Submenus de ventas
  {
    name: 'Ventas',
    url: '/ventas',
    iconComponent: { name: 'cil-tags' },
    children: [
      {
        name: 'Registrar venta',
        url: '/ventas/registrar-venta',
        roles: [Rol.Vendedor],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar ventas',
        url: '/ventas/consultar-ventas',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mis ventas',
        url: '/ventas/mis-ventas',
        roles: [Rol.Vendedor],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Asignar precios',
        url: '/ventas/establecer-precios',
        icon: 'nav-icon-bullet',
      },
    ],
  },
  // Menu Caja
  {
    title: true,
    name: 'Caja',
  },
  // Submenus de caja
  {
    name: 'Caja',
    url: '/caja',
    iconComponent: { name: 'cil-calculator' },
    children: [
      {
        name: 'Abrir caja',
        url: '/caja/abrir-caja',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar cajas',
        url: '/caja/consultar-caja',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mis cajas',
        url: '/caja/mis-cajas',
        roles: [Rol.Vendedor],
        icon: 'nav-icon-bullet',
      }
    ]
  },
  // Menu logistica
  {
    title: true,
    name: 'Logística',
  },
  // Menu compras
  {
    name: 'Compras',
    url: '/compras',
    iconComponent: { name: 'cil-cart' },
    children: [
      {
        name: 'Realizar compra',
        url: '/compras/registrar-compra',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mis compras',
        url: '/compras/mis-compras',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Gestionar compras',
        url: '/compras/consultar-compra',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
    ],
  },
  // Menu mercaderia
  {
    name: 'Mercadería',
    url: '/mercaderia',
    iconComponent: { name: 'cil-inbox' },
    children: [
      {
        name: 'Consultar almacén',
        url: '/mercaderia/consultar-mercaderia',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Distribuir mercadería',
        url: '/mercaderia/distribuir-mercaderia',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar reparto',
        url: '/mercaderia/consultar-reparto',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar stock',
        url: '/mercaderia/consultar-stock',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mi stock',
        url: '/mercaderia/mi-stock',
        roles: [Rol.Vendedor],
        icon: 'nav-icon-bullet',
      },
    ],
  },

  // Menu finanzas
  {
    title: true,
    name: 'Finanzas',
  },
  // Items
  {
    name: 'Detalles',
    url: '/finanzas',
    iconComponent: { name: 'cil-wallet' },
    children: [
      {
        name: 'Consultar balance',
        url: '/finanzas/consultar-balance',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar movimientos',
        url: '/finanzas/consultar-movimientos',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mis movimientos',
        url: '/finanzas/mis-movimientos',
        roles: [Rol.Vendedor],
        icon: 'nav-icon-bullet',
      },
    ],
  },
  // Seccion de mantenedores
  {
    title: true,
    name: 'Mantenedores',
    roles: [Rol.Administrador],
  },
  // Items de mantenedores
  {
    name: 'Categorías',
    url: '/mantenedores/categorias',
    roles: [Rol.Administrador],
    iconComponent: { name: 'cil-badge' },
  },
  {
    name: 'Proveedores',
    url: '/mantenedores/proveedores',
    roles: [Rol.Administrador],
    iconComponent: { name: 'cil-people' },
  },
  {
    name: 'Presentacion de vinos',
    url: '/mantenedores/presentacion-de-vinos',
    roles: [Rol.Administrador],
    iconComponent: { name: 'cil-gradient' },
  },
  {
    name: 'Vinos',
    url: '/mantenedores/vinos',
    roles: [Rol.Administrador],
    icon: 'nav-icon-wine',
    // iconComponent: { name: 'cil-basket' },
  },
  {
    name: 'Sucursales',
    url: '/mantenedores/sucursales',
    roles: [Rol.Administrador],
    iconComponent: { name: 'cil-map' },
  },

  // Seccion de Sistema
  {
    title: true,
    name: 'Sistema',
  },
  // Items de sistema
  {
    name: 'Usuarios',
    url: '/sistema/usuarios',
    iconComponent: { name: 'cil-address-book' },
    roles: [Rol.Administrador],
  },
  {
    name: 'Ajustes',
    url: '/sistema/ajustes',
    iconComponent: { name: 'cil-settings' },
    children: [
      {
        name: 'Editar perfil',
        url: '/sistema/ajustes/editar-perfil',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Cambiar contraseña',
        url: '/sistema/ajustes/cambiar-contrasena',
        icon: 'nav-icon-bullet',
      },
    ],
  },
];
