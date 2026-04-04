import { Sucursal } from "./sucursal";
import { EstadoVenta } from "./enum/EstadoVenta";
import { MetodoPago } from "./enum/metodoPago";
import { DetalleVenta } from "./DetalleVenta";

export interface Venta {
    idVenta?: number;
    codVenta?: string;

    sucursal: Sucursal;

    fecha?: string;
    metodoPago?: MetodoPago;
    descuento?: number;
    total?: number;
    observacion?: string;
    estado?: EstadoVenta;
    idUsuario?: number;
    detalles: DetalleVenta[];
}