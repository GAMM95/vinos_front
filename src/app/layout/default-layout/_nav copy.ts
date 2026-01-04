// import { INavData } from '@coreui/angular';

// export const navItems: INavData[] = [
//   // Item Dashboard
//   {
//     name: 'Inicio',
//     url: '/dashboard',
//     iconComponent: { name: 'cil-speedometer' },
//     // badge: {
//     //   color: 'info',
//     //   text: 'NEW'
//     // }
//   },

//   // Session Productos
//   {
//     title: true,
//     name: 'Productos',
//   },
//   // Items de productos
//   {
//     name: 'Vinos',
//     url: '/productos/',
//     iconComponent: { name: 'cil-drop' },
//     children: [
//       {
//         name: 'Registrar vinos',
//         url: '/productos/registro',
//         icon: 'nav-icon-bullet',
//       },
//       {
//         name: 'Consultar vinos',
//         url: '/productos/listar',
//         icon: 'nav-icon-bullet',
//       },
//       {
//         name: 'Consultar stock',
//         url: '/productos/stock',
//         icon: 'nav-icon-bullet',
//       },
//     ],
//   },

//   // Seccion de compras
//   {
//     title: true,
//     name: 'Finanzas',
//   },
//   {
//     name: 'Compras',
//     url: '/compras/',
//     iconComponent: { name: 'cil-drop' },
//     children: [
//       {
//         name: 'Registrar compras',
//         url: '/compras/registro',
//         icon: 'nav-icon-bullet',
//       },
//       {
//         name: 'Consultar compras',
//         url: '/compras/listar',
//         icon: 'nav-icon-bullet',
//       },
//       {
//         name: 'Consultar stock',
//         url: '/compras/stock',
//         icon: 'nav-icon-bullet',
//       },
//     ],
//   },
//   // Seccion de mantenedores
//   {
//     title: true,
//     name: 'Mantenedores',
//   },
//   // Items de mantenedores
//   {
//     name: 'Categorías',
//     url: '/mantenedores/categorias',
//     iconComponent: { name: 'cil-badge' },
//   },
//   {
//     name: 'Proveedores',
//     url: '/mantenedores/proveedores',
//     iconComponent: { name: 'cil-people' },
//   },
//   {
//     name: 'Presentacion de vinos',
//     url: '/mantenedores/presentacion-de-vinos',
//     iconComponent: { name: 'cil-gradient' },
//   },
//   {
//     name: 'Vinos',
//     url: '/mantenedores/vinos',
//     icon: 'nav-icon-wine',
//     // iconComponent: { name: 'cil-basket' },
//   },
//   {
//     name: 'Sucursales',
//     url: '/mantenedores/sucursales',
//     iconComponent: { name: 'cil-basket' },
//   },

//   // Seccion de Sistema
//   {
//     title: true,
//     name: 'Sistema',
//   },
//   // Items de sistema
//   {
//     name: 'Usuarios',
//     url: '/sistema/usuarios',
//     iconComponent: { name: 'cil-user-follow' },
//   },
//   {
//     name: 'Ajustes',
//     url: '/sistema/ajustes',
//     iconComponent: { name: 'cil-settings' },
//     children: [
//       {
//         name: 'Editar perfil',
//         url: '/sistema/ajustes/editar-perfil',
//         icon: 'nav-icon-bullet',
//       },
//       {
//         name: 'Cambiar contraseña',
//         url: '/sistema/ajustes/cambiar-contrasena',
//         icon: 'nav-icon-bullet',
//       },
//     ],
//   },

//   //   // Seccion de temas
//   //   {
//   //     title: true,
//   //     name: 'Theme',
//   //   },
//   //   // Items
//   //   {
//   //     name: 'Colors',
//   //     url: '/theme/colors',
//   //     iconComponent: { name: 'cil-drop' },
//   //   },
//   //   {
//   //     name: 'Typography',
//   //     url: '/theme/typography',
//   //     linkProps: { fragment: 'headings' },
//   //     iconComponent: { name: 'cil-pencil' },
//   //   },

//   //   // Seccion de componentes
//   //   {
//   //     name: 'Components',
//   //     title: true,
//   //   },
//   //   // Items
//   //   {
//   //     name: 'Base',
//   //     url: '/base',
//   //     iconComponent: { name: 'cil-puzzle' },
//   //     children: [
//   //       {
//   //         name: 'Accordion',
//   //         url: '/base/accordion',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Breadcrumbs',
//   //         url: '/base/breadcrumbs',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Calendar',
//   //         url: 'https://coreui.io/angular/docs/components/calendar/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Cards',
//   //         url: '/base/cards',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Carousel',
//   //         url: '/base/carousel',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Collapse',
//   //         url: '/base/collapse',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'List Group',
//   //         url: '/base/list-group',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Navs & Tabs',
//   //         url: '/base/navs',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Pagination',
//   //         url: '/base/pagination',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Placeholder',
//   //         url: '/base/placeholder',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Smart Table',
//   //         url: 'https://coreui.io/angular/docs/components/smart-table/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Smart Pagination',
//   //         url: 'https://coreui.io/angular/docs/components/smart-pagination/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Popovers',
//   //         url: '/base/popovers',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Progress',
//   //         url: '/base/progress',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Spinners',
//   //         url: '/base/spinners',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Tables',
//   //         url: '/base/tables',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Tabs',
//   //         url: '/base/tabs',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Tooltips',
//   //         url: '/base/tooltips',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     name: 'Buttons',
//   //     url: '/buttons',
//   //     iconComponent: { name: 'cil-cursor' },
//   //     children: [
//   //       {
//   //         name: 'Buttons',
//   //         url: '/buttons/buttons',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Button groups',
//   //         url: '/buttons/button-groups',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Dropdowns',
//   //         url: '/buttons/dropdowns',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Loading Button',
//   //         url: 'https://coreui.io/angular/docs/components/loading-button/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     name: 'Forms',
//   //     url: '/forms',
//   //     iconComponent: { name: 'cil-notes' },
//   //     children: [
//   //       {
//   //         name: 'Autocomplete',
//   //         url: 'https://coreui.io/angular/docs/forms/autocomplete/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Form Control',
//   //         url: '/forms/form-control',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Checks & Radios',
//   //         url: '/forms/checks-radios',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Date Picker',
//   //         url: 'https://coreui.io/angular/docs/forms/date-picker/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Date Range Picker',
//   //         url: 'https://coreui.io/angular/docs/forms/date-range-picker/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Floating Labels',
//   //         url: '/forms/floating-labels',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Input Group',
//   //         url: '/forms/input-group',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Multi Select',
//   //         url: 'https://coreui.io/angular/docs/forms/multi-select/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Password Input',
//   //         url: 'https://coreui.io/angular/docs/forms/password-input/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Range',
//   //         url: '/forms/range',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Range Slider',
//   //         url: 'https://coreui.io/angular/docs/forms/range-slider/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Rating',
//   //         url: 'https://coreui.io/angular/docs/forms/rating/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Select',
//   //         url: '/forms/select',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Stepper',
//   //         url: 'https://coreui.io/angular/docs/forms/stepper/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Time Picker',
//   //         url: 'https://coreui.io/angular/docs/forms/time-picker/',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'danger',
//   //           text: 'PRO',
//   //         },
//   //         attributes: { target: '_blank' },
//   //       },
//   //       {
//   //         name: 'Layout',
//   //         url: '/forms/layout',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Validation',
//   //         url: '/forms/validation',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     name: 'Charts',
//   //     iconComponent: { name: 'cil-chart-pie' },
//   //     url: '/charts',
//   //   },
//   //   {
//   //     name: 'Icons',
//   //     iconComponent: { name: 'cil-star' },
//   //     url: '/icons',
//   //     children: [
//   //       {
//   //         name: 'CoreUI Free',
//   //         url: '/icons/coreui-icons',
//   //         icon: 'nav-icon-bullet',
//   //         badge: {
//   //           color: 'success',
//   //           text: 'FREE',
//   //         },
//   //       },
//   //       {
//   //         name: 'CoreUI Flags',
//   //         url: '/icons/flags',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'CoreUI Brands',
//   //         url: '/icons/brands',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     name: 'Notifications',
//   //     url: '/notifications',
//   //     iconComponent: { name: 'cil-bell' },
//   //     children: [
//   //       {
//   //         name: 'Alerts',
//   //         url: '/notifications/alerts',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Badges',
//   //         url: '/notifications/badges',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Modal',
//   //         url: '/notifications/modal',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Toast',
//   //         url: '/notifications/toasts',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     name: 'Widgets',
//   //     url: '/widgets',
//   //     iconComponent: { name: 'cil-calculator' },
//   //     badge: {
//   //       color: 'info',
//   //       text: 'NEW',
//   //     },
//   //   },
//   //   {
//   //     title: true,
//   //     name: 'Extras',
//   //   },
//   //   {
//   //     name: 'Pages',
//   //     url: '/login',
//   //     iconComponent: { name: 'cil-star' },
//   //     children: [
//   //       {
//   //         name: 'Error 404',
//   //         url: '/404',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //       {
//   //         name: 'Error 500',
//   //         url: '/500',
//   //         icon: 'nav-icon-bullet',
//   //       },
//   //     ],
//   //   },
//   //   {
//   //     title: true,
//   //     name: 'Links',
//   //     class: 'mt-auto',
//   //   },
//   //   {
//   //     name: 'Docs',
//   //     url: 'https://coreui.io/angular/docs/',
//   //     iconComponent: { name: 'cil-description' },
//   //     attributes: { target: '_blank' },
//   //   },
// ];
