import { EstadoVino } from '../../vino';

export interface VinoView {
  idVino: number;
  nombre: string;
  idCategoria: number; 
  nombreCategoria?: string; 
  descripcionVino?: string;
  estadoVino: EstadoVino;
}
