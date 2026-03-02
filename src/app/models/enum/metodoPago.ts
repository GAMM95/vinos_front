export enum MetodoPago {
  EFECTIVO = 'EFECTIVO',
  YAPE = 'YAPE',
  PLIN = 'PLIN',
}

export const METODO_PAGO_BADGE_CLASS: Record<MetodoPago, string> = {
  [MetodoPago.EFECTIVO]: 'bg-warning-subtle text-warning',
  [MetodoPago.YAPE]: 'bg-primary-subtle text-primary',
  [MetodoPago.PLIN]: 'bg-success-subtle text-success',
};

export const METODO_PAGO_LABEL: Record<MetodoPago, string> = {
  [MetodoPago.EFECTIVO]: 'Efectivo',
  [MetodoPago.YAPE]: 'Yape',
  [MetodoPago.PLIN]: 'Plin',
};