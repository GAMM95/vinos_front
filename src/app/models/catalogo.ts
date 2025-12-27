export type EstadoCatalogo = 'ACTIVO' | 'INACTIVO';
export interface Catalogo {
  idCatalogo?: number;
  idProveedor?: number;
  idVino?: number;
  idPresentacion?: number;
  precioUnidad: number;
  observaciones?: string;
  estado?: EstadoCatalogo;
}
