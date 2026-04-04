import { EstadoVenta } from "../../enum/EstadoVenta";
import { MetodoPago } from "../../enum/metodoPago";

export interface VentasView {
  idVenta: number;
  codVenta: string;
  idSucursal: number;
  sucursal: string;
  fechaVenta: string;
  metodoPago: MetodoPago | null;
  descuento: number | null;
  total: number;
  idUsuario: number;
  usuario: string;
  estado: EstadoVenta;
}
