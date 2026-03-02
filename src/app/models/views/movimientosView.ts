import { TipoMovimiento } from "../enum/tipoMovimiento";
import { MetodoPago } from "../enum/metodoPago";

export interface MovimientosView {
    idMovimiento: number;
    idUsuario: number;
    usuario: string;
    idCaja: number;
    codCaja: string;
    fechaMovimiento: string;
    tipo: TipoMovimiento;
    metodoPago: MetodoPago;
    monto: number;
    concepto: string;
}