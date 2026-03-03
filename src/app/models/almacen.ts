import { EstadoRegistro } from "./enum/estadoRegistro";
import { DetalleCompra } from "./detalleCompra";

export interface Almacen {
    idAlmacen: number;
    DetalleCompra: DetalleCompra;
    fecha: string;
    cantidadProductos: number;
    cantidadLitros: number;
    estado: EstadoRegistro;
}
