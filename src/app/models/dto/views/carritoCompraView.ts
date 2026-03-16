import { EstadoCompra } from "../../enum/estadoCompra";
export interface carritoCompraView {
  idCompra: number;
  codCompra: string;
  fechaCarrito: string;
  estado: EstadoCompra;
  idDetCompra: number;
  nombreVino: string;
  presentacion: string;
  cantidad: number;
  subtotal: number;
  idUsuario: number;
  usuario: string;
}
