export type EstadoPresentacion = 'DISPONIBLE' | 'DESCONTINUADO';
export interface Presentacion {
  idPresentacion?: number;
  nombre: string;
  litrosUnidad: number;
  estado?: EstadoPresentacion;
}
