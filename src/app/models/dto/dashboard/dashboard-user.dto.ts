export interface IngresoVentasUserDTO {
  totalMesActual: number;
  totalHistorico: number;
}

export interface CantidadVentasUserDTO {
  totalVentasMesActual: number;
  totalVentasHistorico: number;
}

export interface VentasLitrosUserDTO {
  litrosMesActual: number;
  litrosTotales: number;
}

export interface IngresoVentasAnualUserDTO {
  mes: string;
  totalRecaudado: number;
}

export interface InversionComprasAnualUserDTO {
  mes: string;
  totalRecaudado: number;
}

export interface BalanceNetoMensualUserDTO {
  mes: string;
  balanceNeto: number;
  ingresos: number;
  egresos: number;
  reversos: number;
}

export interface CantidadComprasAnualUserDTO {
  mes: string;
  cantidadCompras: number;
}

export interface CantidadVentasAnualUserDTO {
  mes: string;
  cantidadVentas: number;
}

export interface StockUserDTO {
  idSucursal: number;
  nombreVino: string;
  stockLitros: number;
  totalLitros: number;
  estado: string;
}

export interface VinoMasVendidoUserDTO {
  idUsuario: number;
  nombreVino: string;
  totalVendido: number;
}