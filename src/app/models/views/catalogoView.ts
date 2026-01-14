import { EstadoCatalogo } from "../catalogo";

export interface CatalogoView {
  idCatalogo: number;
  idProveedor: number;
  codProveedor: string;

  idVino: number;
  nombreVino: string;

  idPresentacion: number;
  nombrePresentacion: string;

  litrosUnidad?: string;
  precioUnidad: number;
  observacion?: string;

  estadoCatalogo: EstadoCatalogo;
}
