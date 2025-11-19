import { Persona } from './persona';

export interface Usuario {
  idUsuario: number;
  persona: Persona;
  username: string;
  password?: string | null;
  passwordNueva?: string | null;
  rol: string;
  estado: string;
  rutaFoto?: string | null;
  nombreCompleto?: string;
}
