export type EstadoCatalogo = 'ACTIVO' | 'INACTIVO';

export interface Catalogo {
  idCatalogo?: number;
  idProveedor: number;
  codProveedor?: string;
  idVino: number;
  idPresentacion: number;
  litrosUnidad?: string;
  precioUnidad: number;
  observacion?: string;
  estado?: EstadoCatalogo;
}
