import { BalanceGlobalDTO, BalanceNetoDTO, CantidadComprasMensualDTO, CantidadVentasMensualDTO, LitrosVendidosTotalDTO, StockLitrosAlmacenDTO, StockTotalLitrosSucursalDTO, StockVinoSucursal } from "./dto/dashboard/dashboard-admin.dto";
import { BalanceNetoMensualUserDTO, CantidadComprasAnualUserDTO, CantidadVentasAnualUserDTO, CantidadVentasUserDTO, IngresoVentasAnualUserDTO, IngresoVentasUserDTO, InversionComprasAnualUserDTO, StockUserDTO, VentasLitrosUserDTO, VinoMasVendidoUserDTO } from "./dto/dashboard/dashboard-user.dto";



/* Dashboard para user - VENDEDOR */
export interface DashboardUser {
  ingresoVentas: IngresoVentasUserDTO;
  cantidadVentas: CantidadVentasUserDTO;
  litros: VentasLitrosUserDTO;
  ingresoVentasAnuales: IngresoVentasAnualUserDTO[];
  inversionComprasAnuales: InversionComprasAnualUserDTO[];
    balanceNetoMensuales: BalanceNetoMensualUserDTO[];
  cantidadComprasAnuales: CantidadComprasAnualUserDTO[];
  cantidadVentasAnuales: CantidadVentasAnualUserDTO[];
  stock: StockUserDTO[];
  vinoMasVendido: VinoMasVendidoUserDTO;
}

/* Dashboard para admin - ADMINISTRADOR */
export interface DashboardAdmin {
  litrosVendidos: LitrosVendidosTotalDTO;
  stockLitrosSucursal: StockTotalLitrosSucursalDTO[];
  stockVinoSucursal: StockVinoSucursal[];
  stockLitrosAlmacen: StockLitrosAlmacenDTO;
  cantidadVentasMensual: CantidadVentasMensualDTO[];
  cantidadComprasMensual: CantidadComprasMensualDTO[];
  balanceNetoDiario: BalanceNetoDTO[];
  balanceGlobal: BalanceGlobalDTO;
}