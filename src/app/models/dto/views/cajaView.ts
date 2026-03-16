import { EstadoCaja } from "../../enum/estadoCaja";

export interface CajaView {
    idCaja: number;
    codCaja: string;
    idSucursal: number;
    sucursal: string;
    idUsuario: number;
    usuario: string;
    fechaApertura: string;
    fechaCierre: string;
    saldoInicial: number;
    saldoActual: number;
    saldoFinal: number;
    estado: EstadoCaja;
}
