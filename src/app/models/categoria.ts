export type EstadoCategoria = 'ACTIVO' | 'INACTIVO';
export interface Categoria {
  idCategoria?: number; 
  nombre: string;
  descripcion?: string;
  estado?: EstadoCategoria;
}
