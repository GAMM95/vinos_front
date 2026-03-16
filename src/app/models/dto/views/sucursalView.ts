import { EstadoSucursal } from "../../sucursal";

export interface SucursalView {
  idSucursal: number;
  nombreSucursal: string;
  ubicacionSucursal: string;
  latitudSucursal: number;
  longitudSucursal: number;
  estadoSucursal: EstadoSucursal;
}
