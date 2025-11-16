export interface Proveedor {
  idProveedor?: number;
  codProveedor?: string;
  razonSocial: string;
  ruc: string;
  contacto?: string;
  ubicacion?: string;
  estado?: 'ACTIVO' | 'INACTIVO';
}
