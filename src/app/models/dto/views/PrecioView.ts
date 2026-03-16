import { EstadoRegistro } from "../../enum/estadoRegistro";


export interface PrecioView {
    idPrecio: number;
    idVino: number;
    nombreVino: string;
    idSucursal: number;
    nombreSucursal: string;
    origen: string;
    
    precioVenta: number;
    fechaInicio: string;
    fechaFin: string;
    estado: EstadoRegistro;
}