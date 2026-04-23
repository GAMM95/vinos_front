export type EstadoCategoria = 'ACTIVO' | 'INACTIVO';
export interface Categoria {
  idCategoria?: number; 
  nombreCategoria: string;
  descripcionCategoria?: string;
  estado?: EstadoCategoria;
}
