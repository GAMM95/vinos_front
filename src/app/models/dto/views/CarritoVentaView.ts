export interface CarritoVentaView {
    idDetalleVenta: number;
    idVino: number;
    nombreVino: string;
    origen: string;

    cantidadLitros: number;
    precioLitro: number;
    subTotal: number;

    idUsuario: number;
    usuario: string;
}