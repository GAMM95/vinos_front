import { EstadoCaja } from "./enum/estadoCaja";

export interface Caja {
    idCaja: number;
    codCaja: string;
    sucursal: string;
    usuario: string;
    fechaApertura: string;
    fechaCierre: string;
    saldoInicial: number;
    saldoActual: number;
    saldoFinal: number;
    estadoCaja: EstadoCaja;
}
