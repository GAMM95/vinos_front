import { EstadoRegistro } from "./enum/estadoRegistro";
import { Sucursal } from "./sucursal";
import { Vino } from "./vino";

export interface Precio {
    idPrecio: number;
    vino: Vino;
    sucursal: Sucursal;
    precioVenta: number;
    fechaInicio: string;
    fechaFin: string;
    estado: EstadoRegistro;
}