export interface Persona {
  idPersona: number;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  celular?: string | null;
  email: string;
  domicilio?: string | null;
}
