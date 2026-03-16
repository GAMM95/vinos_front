// usuario-view.model.ts
export interface UsuarioView {
  idUsuario: number;
  idPersona: number;
  username: string;
  nombres: string;
  apellidoPaterno: string;
  apellidoMaterno: string;
  nombreCompleto: string;
  celular?: string | null;
  email: string;
  domicilio?: string | null;
  idSucursal?: number | null;
  nombreSucursal?: string | null;
  rutaFoto?: string | null;
  rol: string;
  estado: string;
  urlFoto?: string;
}
