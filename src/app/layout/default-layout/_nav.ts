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
    name: 'Finanzas',
  },
  {
    name: 'Compras',
    url: '/compras/',
    iconComponent: { name: 'cil-drop' },
    children: [
      {
        name: 'Registrar compras',
        url: '/compras/registro',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar compras',
        url: '/compras/listar',
        icon: 'nav-icon-bullet',
      },
      {
        name: 'Consultar stock',
        url: '/compras/stock',
        icon: 'nav-icon-bullet',
      },
    ],
  },
  // Seccion de mantenedores
  {
    title: true,
    name: 'Mantenedores',
  },
  // Items de mantenedores
  {
    name: 'Categorías',
    url: '/mantenedores/categorias',
    iconComponent: { name: 'cil-badge' },
  },
  {
    name: 'Proveedores',
    url: '/mantenedores/proveedores',
    iconComponent: { name: 'cil-people' },
  },
  {
    name: 'Presentacion de vinos',
    url: '/mantenedores/presentacion-de-vinos',
    iconComponent: { name: 'cil-gradient' },
  },
  {
    name: 'Vinos',
    url: '/mantenedores/vinos',
    icon: 'nav-icon-wine',
    // iconComponent: { name: 'cil-basket' },
  },
  {
    name: 'Sucursales',
    url: '/mantenedores/sucursales',
    iconComponent: { name: 'cil-basket' },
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
    iconComponent: { name: 'cil-user-follow' },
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
