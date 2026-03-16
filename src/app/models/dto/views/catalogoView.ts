import { EstadoCatalogo } from "../../catalogo";
import { TipoVino } from "../../enum/tipoVino";


export interface CatalogoView {
  idCatalogo: number;
  idProveedor: number;
  codProveedor: string;
  nombreProveedor: string;

  idVino: number;
  nombreVino: string;

  idPresentacion: number;
  nombrePresentacion: string;
  volumen: number;
  presentacion: string;
  precioUnidad: number;

  tipoVino: TipoVino;
  estadoCatalogo: EstadoCatalogo;
}