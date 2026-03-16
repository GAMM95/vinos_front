import { SafeResourceUrl } from "@angular/platform-browser";

export type EstadoSucursal = 'ABIERTO' | 'CERRADO';
export interface Sucursal {
  idSucursal?: number;
  nombre?: string;
  ubicacion?: string;
  latitud?: number;
  longitud?: number;
  estado?: EstadoSucursal;

  // Propiedad solo para la vista
  mapaUrl?: SafeResourceUrl;
}
