import { OrigenVino } from './enum/origenVino';
export type EstadoProveedor = 'ACTIVO' | 'INACTIVO';
export interface Proveedor {
  idProveedor?: number;
  codProveedor?: string;
  razonSocial: string;
  origen: OrigenVino;
  ruc: string;
  contacto?: string;
  ubicacion?: string;
  estado?: EstadoProveedor;
}
