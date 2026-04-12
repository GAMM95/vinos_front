import { EstadoCompra } from '../../enum/estadoCompra';

export interface compraView {
  idCompra: number;
  codCompra: string;
  fechaCompra: string;
  fechaCarrito: string;
  estado: EstadoCompra;
  idDetCompra: number;
  nombreVino: string;
  presentacion: string;
  cantidad: number;
  subtotal: number;
  subtotalCalculado: number;
  costoTransporte: number;
  costoEmbalaje: number;
  costoEnvioAgencia: number;
  costoLogistico: number;
  totalCompra: number;
  idUsuario: number;
  usuario: string;
  username: string;
  rol: string;
}
