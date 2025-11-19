export type EstadoRegistro = 'ACTIVO' | 'INACTIVO';
export interface Vino {
  idVino?: number;
  nombre: string;
  idCategoria: number;
  precioVenta: number;
  descripcion?: string;
  estado?: EstadoRegistro;
}
