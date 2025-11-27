export type EstadoPresentacion = 'DISPONIBLE' | 'DESCONTINUADO';
export interface Presentacion {
  idPresentacion?: number;
  descripcion: string;
  volumen: number;
  unidadVolumen: {
    idUnidadVolumen: number;
    unidad?: string;
  };
  estado?: EstadoPresentacion;
}
