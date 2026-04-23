import { OrigenVino } from "../../enum/origenVino";


export interface AlmacenView {
    idAlmacen: number;
    idCatalogo: number;
    idVino: number;
    nombreVino: string;
    origen: OrigenVino;
    presentacion: string;
    totalUnidades: number;
    totalLitros: number;
    fechaDistribucion: string;
}
