export interface DetalleVenta {
  idDetalleVenta?: number;
  idVenta?: number;
  idVino: number;
  cantidadLitros: number;
  precioLitro?: number;
  subtotal?: number;
}