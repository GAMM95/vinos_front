# Viña Cascas

Aplicación web para la gestión de ventas y operaciones de Viña Cascas. La interfaz permite trabajar con ventas, compras, cajas, inventario, finanzas y administración del sistema, con vistas que dependen del rol del usuario.

## Funcionalidades

- Panel de inicio para administradores y vendedores.
- Registro y consulta de ventas, comprobantes y precios.
- Apertura y consulta de cajas y movimientos.
- Registro y seguimiento de compras.
- Consulta y distribución de mercadería, almacenes, repartos y stock.
- Gestión de vinos, presentaciones, categorías, proveedores y sucursales.
- Administración de usuarios, perfil y contraseña.
- Notificaciones en tiempo real mediante WebSocket.

## Requisitos

- Node.js `^20.19.0 || ^22.12.0 || ^24.0.0`.
- npm `>= 9`.
- Acceso al servicio backend de Viña Cascas para iniciar sesión y cargar datos.

## Configuración

1. Clona el repositorio y entra en el directorio del proyecto.
2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Configura la URL del backend en `src/environments/environment.ts` para desarrollo y en `src/environments/environment.prod.ts` para producción. Ajusta también la configuración de WebSocket si el entorno del backend lo requiere.
4. Inicia la aplicación:

   ```bash
   npm start
   ```

   Abre [http://localhost:4200](http://localhost:4200). El servidor de desarrollo recarga la aplicación al detectar cambios.

> La aplicación requiere que el backend esté disponible y que la URL configurada sea accesible desde el navegador.

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm start` | Inicia Angular en modo desarrollo. |
| `npm run build` | Genera la compilación de producción en `dist/`. |
| `npm run watch` | Compila en modo desarrollo y observa cambios. |
| `npm test` | Ejecuta las pruebas unitarias con Karma. |

## Tecnologías

- Angular 21 y TypeScript.
- CoreUI para Angular.
- RxJS y Angular Router.
- Chart.js para gráficos.
- STOMP y SockJS para comunicación en tiempo real.

## Estructura del proyecto

- `src/app/auth/`: autenticación, registro y recuperación de contraseña.
- `src/app/core/`: configuración de API, interceptores, modelos y servicios compartidos.
- `src/app/layout/`: estructura y navegación principal.
- `src/app/views/`: módulos de ventas, compras, caja, mercadería, finanzas y administración.
- `src/app/shared/`: componentes compartidos.
- `src/environments/`: configuración por entorno.

## Licencia

Este proyecto se distribuye bajo la licencia MIT. Consulta el archivo [LICENSE](LICENSE) para ver el texto completo y los avisos de copyright, incluidos los componentes de terceros.
