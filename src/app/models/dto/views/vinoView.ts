import { EstadoVino } from '../../vino';

export interface VinoView {
  idVino: number;
  nombreVino: string;
  idCategoria: number; 
  nombreCategoria?: string; 
  descripcionVino?: string;
  estadoVino: EstadoVino;
}
