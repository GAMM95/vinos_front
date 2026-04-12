// models/notificacion.model.ts
export interface Notificacion {
  idNotificacion: number;
  tipo: 'SUCCESS' | 'INFO' | 'WARNING' | 'ERROR';
  titulo: string;
  mensaje: string;
  ruta: string;
  leida: boolean;
  fechaCreacion: string;
}