export type EstadoSucursal = 'ABIERTO' | 'CERRADO'
export interface Sucursal {
  idSucursal?: number;
  nombre: string;
  ubicacion: string;
  latitud?: number;
  longitud?: number;
  estado?: EstadoSucursal;
}
