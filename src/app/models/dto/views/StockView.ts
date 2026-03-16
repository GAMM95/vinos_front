import { EstadoStock } from "../../enum/estadoStock";
import { OrigenVino } from "../../enum/origenVino";


export interface StockView {
    idStock: number;
    idSucursal: number;
    sucursal: string;
    idVino: number;
    nombreVino: string;
    categoria: string;
    presentacion: string;
    origen: OrigenVino;
    stockGalones: number;
    stockLitros: number;
    totalLitros: number;
    precioVenta: number;
    estado: EstadoStock;
}