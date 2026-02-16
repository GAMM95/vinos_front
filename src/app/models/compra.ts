import { EstadoCompra } from './enum/estadoCompra';

import { DetalleCompra } from './detalleCompra';

export interface Compra {
  idCompra?: number;
  codCompra?: string;

  fechaCarrito?: string;
  fechaCompra?: string;
  
  costoEmbalaje?: number;
  costoEnvioAgencia?: number;
  costoTransporte?: number;
  totalCompra?: number;

  observaciones?: string;
  estado?: EstadoCompra;

  detalles: DetalleCompra[];
}

 export type TabCompra = 'confirmadas' | 'pendientes' | 'anuladas';

