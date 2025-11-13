import { Persona } from './persona';

export interface Usuario {
  idUsuario: number;
  persona: Persona;
  username: string;
  password?: string | null;
  rol: string;
  estado: string;
  nombreCompleto?: string; 
}
