import { EstadoPresentacion } from "../../presentacion";

export interface PresentacionView {
  idPresentacion: number;
  descripcion: string;
  volumen: number;
  volumenTexto?: string;
  idUnidadVolumen: number;
  unidad: string;
  estado: EstadoPresentacion;
}
