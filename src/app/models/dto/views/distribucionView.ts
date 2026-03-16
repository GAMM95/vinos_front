import { OrigenVino } from "../../enum/origenVino";

export interface DistribucionView {
    idDistribucion: number;
    idAlmacen: number;
    idSucursal: number;
    sucursal: string;
    vino: string;
    origen: OrigenVino;
    presentacion: string;
    cantidad: number;
    fechaDistribucion: string;
}