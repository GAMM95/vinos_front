export interface VinoCompraCard {
  idVino: number;
  nombreVino: string;
  categoria: string;
  razonSocial: string;
  tipoVino: string;
  origenVino: string;
  presentaciones: PresentacionCompra[];
}

export interface PresentacionCompra {
  idCatalogo: number;
  idPresentacion: number;
  presentacion: string;
  precioUnidad: number;
}
