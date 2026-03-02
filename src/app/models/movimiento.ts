import { MetodoPago } from "./enum/metodoPago";
import { TipoMovimiento } from "./enum/tipoMovimiento";

export interface Movimiento {
    idMovimiento: number;
    idCaja: number;
    tipoMovimiento: TipoMovimiento;
    metodoPago: MetodoPago;
    concepto: string;
    monto: number;
    fecha: string;
    idCompra: number;
    idVenta: number;
}