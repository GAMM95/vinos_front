import { MetodoPago } from "../../enum/metodoPago";
import { TipoMovimiento } from "../../enum/tipoMovimiento";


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