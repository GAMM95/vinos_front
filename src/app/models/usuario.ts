import { Rol } from './enum/rol';
import { Persona } from './persona';
import { Sucursal } from './sucursal';

export interface Usuario {
  idUsuario: number;
  persona: Persona;
  username: string;
  password?: string | null;
  passwordNueva?: string | null;
  rol: Rol;
  estado: string;
  rutaFoto?: string | null;
  nombreCompleto?: string;
  sucursal?: Sucursal;
  /** Propiedad calculada para mostrar foto en el front */
  urlFoto?: string;
}
