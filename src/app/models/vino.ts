export type EstadoVino = 'REGISTRADO' | 'DISPONIBLE' | 'AGOTADO' | 'INACTIVO';
export interface Vino {
  idVino?: number;
  nombre: string;
  categoria: { idCategoria: number; nombreCategoria?: string };
  descripcion?: string;
  estado?: EstadoVino;
}
