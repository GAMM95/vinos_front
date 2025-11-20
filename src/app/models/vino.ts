export type EstadoVino = 'DISPONIBLE' | 'AGOTADO' | 'INACTIVO';
export interface Vino {
  idVino?: number;
  nombre: string;
  idCategoria: number;
  precioVenta: number;
  descripcion?: string;
  estado?: EstadoVino;
}
