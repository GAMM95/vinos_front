import { Rol } from '../../models/enum/rol';
import { NavItem } from './nav-Item';

export const navItems: NavItem[] = [
  // Item Dashboard
  {
    name: 'Inicio',
    url: '/dashboard',
    iconComponent: { name: 'cil-speedometer' },
    // badge: {
    //   color: 'info',
    //   text: 'NEW'
    // }
  },

  // Session Productos
  {
    title: true,
    name: 'Productos',
  },
  // Items de productos
  {
    name: 'Vinos',
    url: '/productos/',
    iconComponent: { name: 'cil-drop' },
    children: [
      {
        name: 'Registrar vinos',
        url: '/productos/registro',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar vinos',
        url: '/productos/listar',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar stock',
        url: '/productos/stock',
        icon: 'nav-icon-bullet',
      },
    ],
  },

  // Seccion de compras
  {
    title: true,
    name: 'Logística',
  },
  // Items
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
        name: 'Consultar compras',
        url: '/compras/consultar-compra',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
    ],
  },
  {
    name: 'Ventas',
    url: '/ventas',
    iconComponent: { name: 'cil-tags' },
    children: [
      {
        name: 'Registrar venta',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Mis ventas',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar ventas',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
    ],
  },
  {
    name: 'Distribución',
    url: 'distribucion',
    iconComponent: { name: 'cil-location-pin' },
    children: [
      {
        name: 'Gestionar almacén',
        roles: [Rol.Administrador],
        icon: 'nav-icon-bullet',
      },
    ],
  },
  // Seccion de finanzas
  {
    title: true,
    name: 'Finanzas',
  },
  // Items
  {
    name: 'Detalles',
    url: '/detalles',
    iconComponent: { name: 'cil-wallet' },
    children: [
      {
        name: 'Realizar compra',
        url: '/compras/registrar-compra',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Reportes',
        url: '/compras/registrar-compra',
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
