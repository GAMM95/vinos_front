import { ApiConfig } from './api.config';

const BASE = `${ApiConfig.baseUrl}/api/v1`;

export const API = {
	auth: {
		login: () => `${BASE}/auth/sesion`,
		registro: () => `${BASE}/auth/registro`,
		resetPassword: (id: number) => `${BASE}/auth/usuarios/${id}/password`,
		cambiarPassword: () => `${BASE}/auth/usuarios/me/password`,
		solicitarRecuperacion: () => `${BASE}/auth/password/recuperacion`,
		restaurarPassword: () => `${BASE}/auth/password/restauracion`,
	},

	usuarios: {
		base: () => `${BASE}/usuarios`,
		paginado: () => `${BASE}/usuarios/paginado`,
		byId: (id: number) => `${BASE}/usuarios/${id}`,
		filtro: () => `${BASE}/usuarios/filtro`,
		inactivar: (id: number) => `${BASE}/usuarios/${id}/inactivacion`,
		activar: (id: number) => `${BASE}/usuarios/${id}/activacion`,
		usernameDisponible: () => `${BASE}/usuarios/username/disponibilidad`,
		cambiarRol: (id: number) => `${BASE}/usuarios/${id}/rol`,
	},


	// ─── MANTENIMIENTO ────────────────────────────────────────────────────────────
	categorias: {
		base: () => `${BASE}/categorias`,
		crear: () => `${BASE}/categorias`,
		actualizar: (id: number) => `${BASE}/categorias/${id}`,
		cambiarEstado: (id: number) => `${BASE}/categorias/${id}/estado`,
	},

	sucursales: {
		base: () => `${BASE}/sucursales`,
		crear: () => `${BASE}/sucursales`,
		actualizar: (id: number) => `${BASE}/sucursales/${id}`,
		cambiarEstado: (id: number) => `${BASE}/sucursales/${id}/estado`,
		filtrar: () => `${BASE}/sucursales/filtrar`,
	},

	presentaciones: {
		base: () => `${BASE}/presentaciones`,
		crear: () => `${BASE}/presentaciones`,
		actualizar: (id: number) => `${BASE}/presentaciones/${id}`,
		cambiarEstado: (id: number) => `${BASE}/presentaciones/${id}/estado`,
		filtrar: () => `${BASE}/presentaciones/filtro`,
	},

	vinos: {
		base: () => `${BASE}/vinos`,
		paginado: () => `${BASE}/vinos/paginado`,
		compra: () => `${BASE}/vinos/compra`,
		compraPaginado: () => `${BASE}/vinos/compra/paginado`,
		filtro: () => `${BASE}/vinos/filtro`,
		compraFiltro: () => `${BASE}/vinos/compra/filtro`,
		compraFiltroPaginado: () => `${BASE}/vinos/compra/filtro/paginado`,
		crear: () => `${BASE}/vinos`,
		actualizar: (id: number) => `${BASE}/vinos/${id}`,
		eliminar: (id: number) => `${BASE}/vinos/${id}/eliminacion`,
	},

	proveedores: {
		base: () => `${BASE}/proveedores`,
		crear: () => `${BASE}/proveedores`,
		actualizar: (id: number) => `${BASE}/proveedores/${id}`,
		cambiarEstado: (id: number) => `${BASE}/proveedores/${id}/estado`,
		filtrar: () => `${BASE}/proveedores/filtro`,
	},

	catalogos: {
		base: () => `${BASE}/catalogos`,
		crear: () => `${BASE}/catalogos`,
		actualizar: (id: number) => `${BASE}/catalogos/${id}`,
		cambiarEstado: (id: number) => `${BASE}/catalogos/${id}/estado`,
		filtrar: () => `${BASE}/catalogos/filtro`,
		paginado: () => `${BASE}/catalogos/paginado`,
	},

	// ─── COMBOS ───────────────────────────────────────────────────────────
	combos: {
		base: `${BASE}/combos`,

		unidadesVolumen: () => `${BASE}/combos/unidades-volumen`,
		categorias: () => `${BASE}/combos/categorias`,
		proveedores: () => `${BASE}/combos/proveedores`,
		presentaciones: () => `${BASE}/combos/presentaciones`,
		vinos: () => `${BASE}/combos/vinos`,
		sucursales: () => `${BASE}/combos/sucursales`,
		usuarios: () => `${BASE}/combos/usuarios`,
	},

	enums: {
		base: `${BASE}/enums`,

		tiposVino: () => `${BASE}/enums/tipos-vino`,
		origenesVino: () => `${BASE}/enums/origenes-vino`,
		metodosPago: () => `${BASE}/enums/metodos-pago`,
		tiposFinanza: () => `${BASE}/enums/tipos-finanza`,
	},

	// ─── MOVIMIENTOS ──────────────────────────────────────────────────────

	movimientos: {
		base: () => `${BASE}/movimientos`,

		mios: () => `${BASE}/movimientos/mios`,
		miosFiltro: () => `${BASE}/movimientos/mios/filtro`,
		filtro: () => `${BASE}/movimientos/filtro`,
		cajaUsuario: (id: number) => `${BASE}/movimientos/cajas/${id}`,
		cajaAdmin: (id: number) => `${BASE}/movimientos/cajas/${id}/admin`,
		filtroCaja: () => `${BASE}/movimientos/cajas/filtro`,
	},


	// ─── CAJAS ────────────────────────────────────────────────────────────

	cajas: {
		base: () => `${BASE}/cajas`,
		crear: () => `${BASE}/cajas`,
		detalle: (id: number) => `${BASE}/cajas/${id}`,
		actualizar: (id: number) => `${BASE}/cajas/${id}`,
		abrir: () => `${BASE}/cajas/apertura`,
		cerrar: (id: number) => `${BASE}/cajas/${id}/cierre`,
		siguienteCodigo: () => `${BASE}/cajas/siguiente-codigo`,
		miaAbierta: () => `${BASE}/cajas/mia/abierta`,
		mias: () => `${BASE}/cajas/mias`,
		miasFiltro: () => `${BASE}/cajas/mias/filtro`,
		adminFiltro: () => `${BASE}/cajas/filtro`,
	},

	// ─── LOGISTICA ────────────────────────────────────────────────────────────.

	almacenes: {
		base: () => `${BASE}/almacenes`,

		stockDetallado: () => `${BASE}/almacenes/stock/detallado`,
		stockPorVino: () => `${BASE}/almacenes/stock/por-vino`,
		stockPorOrigen: () => `${BASE}/almacenes/stock/por-origen`,
		stockDistribucion: () => `${BASE}/almacenes/stock/distribucion`,
	},


	distribuciones: {
		base: `${BASE}/distribuciones`,
		distribuir: () => `${BASE}/distribuciones`,
		baseListar: () => `${BASE}/distribuciones`,
		filtro: () => `${BASE}/distribuciones/filtro`,
	},

	stock: {
		base: `${BASE}/stock`,
		listar: () => `${BASE}/stock`,
		porSucursal: (idSucursal: number) => `${BASE}/stock/sucursales/${idSucursal}`,
		miSucursal: () => `${BASE}/stock/sucursal/actual`,
		stockVenta: () => `${BASE}/stock/venta`,
	},

	compras: {
		base: () => `${BASE}/compras`,

		// ───── Carrito ─────
		carrito: () => `${BASE}/compras/carrito`,
		carritoCantidad: () => `${BASE}/compras/carrito/cantidad`,
		carritoTotal: () => `${BASE}/compras/carrito/total`,
		carritoItem: (id: number) => `${BASE}/compras/carrito/${id}`,

		mias: () => `${BASE}/compras/compras-user`,
		miasFiltro: () => `${BASE}/compras/user/filtrar`,
		detalle: (id: number) => `${BASE}/compras/${id}/detalle`,
		pendientes: () => `${BASE}/compras/pendientes`,
		confirmar: () => `${BASE}/compras`,
		filtro: () => `${BASE}/compras/filtro`,
		detalleAdmin: (id: number) => `${BASE}/compras/${id}/detalle/admin`,
		confirmadas: () => `${BASE}/compras/confirmadas`,
		anuladas: () => `${BASE}/compras/anuladas`,
		estado: (id: number) => `${BASE}/compras/${id}/estado`,
		anular: (id: number) => `${BASE}/compras/${id}/anulacion`,
		revertir: (id: number) => `${BASE}/compras/${id}/reversion`,
	},


	// ─── VENTAS ────────────────────────────────────────────────────────────

	precios: {
		base: `${BASE}/precios`,

		listar: () => `${BASE}/precios`, // GET (admin)
		miSucursal: () => `${BASE}/precios/mi-sucursal`, // GET (vendedor)
		filtro: () => `${BASE}/precios/filtro`, // GET (admin)
		historial: () => `${BASE}/precios/historial`, // GET (idVino + idSucursal)
		historialFiltro: () => `${BASE}/precios/historial/filtro`, // GET (nombreVino)
		asignar: () => `${BASE}/precios`, // POST
	},

	ventas: {
		base: () => `${BASE}/ventas`,
		carrito: () => `${BASE}/ventas/carrito`,
		carritoActual: () => `${BASE}/ventas/carrito/actual`,
		confirmar: () => `${BASE}/ventas/confirmacion`,
		anular: (id: number) => `${BASE}/ventas/${id}/anulacion`,
		mias: () => `${BASE}/ventas/mias`,
		miasFiltro: () => `${BASE}/ventas/mias/filtro`,
		filtro: () => `${BASE}/ventas/filtro`,
		detalle: (id: number) => `${BASE}/ventas/${id}/detalle`,
		verPdf: (id: number) => `${BASE}/ventas/${id}/pdf-view`,
	},

	// ─── NOTIFICACIONES ────────────────────────────────────────────────────────────
	notificaciones: {
		base: `${BASE}/notificaciones`,
		listar: () => `${BASE}/notificaciones`, // GET
		noLeidasCantidad: () => `${BASE}/notificaciones/no-leidas/cantidad`, // GET
		marcarLeida: (id: number) => `${BASE}/notificaciones/${id}/lectura`, // PATCH
		marcarTodasLeidas: () => `${BASE}/notificaciones/lectura`, // PATCH
	},

	// ─── DASHBOARD ────────────────────────────────────────────────────────────
	dashboard: {
		base: `${BASE}/dashboard`,
		vendedor: () => `${BASE}/dashboard/vendedor`, // GET
		administrador: () => `${BASE}/dashboard/administrador`, // GET
	},

	// ─── COMPROBANTES ──────────────────────────────────────────────────────────
	comprobantes: {
		base: () => `${BASE}/comprobantes`,
		// 🔹 POR VENTA
		pdfPorVenta: (idVenta: number) => `${BASE}/comprobantes/venta/${idVenta}/pdf`,
		ticketPorVenta: (idVenta: number) => `${BASE}/comprobantes/venta/${idVenta}/ticket`,
		// 🔹 POR COMPROBANTE
		pdfPorComprobante: (idComprobante: number) => `${BASE}/comprobantes/${idComprobante}/pdf`,
		ticketPorComprobante: (idComprobante: number) => `${BASE}/comprobantes/${idComprobante}/ticket`,
	},

	// ─── REPORTES ──────────────────────────────────────────────────────────


	reportes: {
		base: () => `${BASE}/reportes`,
		// 🔹 COMPRAS
		compras: () => `${BASE}/reportes/compras`,
		detalleCompra: (idCompra: number) => `${BASE}/reportes/compras/${idCompra}/detalle`,
		comprasPdf: () => `${BASE}/reportes/compras/pdf`,
		detalleCompraPdf: (idCompra: number) => `${BASE}/reportes/compras/detalle/${idCompra}/pdf`,
	},

};