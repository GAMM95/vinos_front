import { Almacen } from "./almacen";
import { Sucursal } from "./sucursal";

export interface DistribucionSucursal {
    idDistribucion: number;
    almacen: Almacen;
    sucursal: Sucursal;
    cantidad: number;
    fecha?: string;
    observacion?: string;
}

