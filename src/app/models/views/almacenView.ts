
import { OrigenVino } from '../enum/origenVino';

export interface AlmacenView {
    idCatalogo: number;
    idVino: number;
    nombreVino: string;
    origen: OrigenVino;
    presentacion: string;
    totalUnidades: number;
    totalLitros: number;
}
