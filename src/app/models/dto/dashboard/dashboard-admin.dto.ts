
/* Dashboard Admin */

// Muestra la cantidad de litros vendidos en totoal 
export interface LitrosVendidosTotalDTO {
  litrosMesActual: number;
  litrosTotales: number;
}

// Muestra el stock total en litros de cada sucursal
export interface StockTotalLitrosSucursalDTO {
  sucursal: string;
  stockLitros: number;
}

// Muestra el stock en litros de cada vino por sucursal
export interface StockVinoSucursal {
  sucursal: string;
  nombreVino: string;
  stockLitros: number;
}

// Muestra el stock de vinos en el almacen
export interface StockLitrosAlmacenDTO {
  stockLitros: number;
}

// Muestra la cantidad de ventas para los últimos 12 meses
export interface CantidadVentasMensualDTO {
  mes: string;
  cantidadVentas: number;
}

// Muestra la cantidad de compras para los últimos 12 meses
export interface CantidadComprasMensualDTO {
  mes: string;
  cantidadCompras: number;
}

// Muestra el balance neto mensual
export interface BalanceNetoDTO {
  dia: string;
  ventasNetas: number;
  comprasNetas: number;
  balanceNeto: number;
}

// Muestra el balance global
export interface BalanceGlobalDTO {
  balanceNeto: number;
  ingresos: number;
  egresos: number;
  reversos: number;
}