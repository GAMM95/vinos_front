import { TipoVino } from "./enum/tipoVino";

export type EstadoCatalogo = 'ACTIVO' | 'INACTIVO';

export interface Catalogo {
  idCatalogo?: number;
  idProveedor: number;
  codProveedor?: string;

  idVino: number;
  idPresentacion: number;

  precioUnidad: number;

  tipoVino: TipoVino; 
  estado?: EstadoCatalogo;
}
