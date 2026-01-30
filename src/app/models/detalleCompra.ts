export interface DetalleCompra {
  idDetalleCompra?: number;
  idCompra?: number;

  idCatalogo: number;
  cantidad: number;
  subtotal?: number;
}
