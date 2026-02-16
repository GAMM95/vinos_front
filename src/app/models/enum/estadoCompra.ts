export enum EstadoCompra {
  PENDIENTE = 'PENDIENTE',
  CONFIRMADA = 'CONFIRMADA',
  CERRADA = 'CERRADA',
  ANULADA = 'ANULADA'
}

export const ESTADO_COMPRA_BADGE_CLASS: Record<EstadoCompra, string> = {
  [EstadoCompra.PENDIENTE]: 'bg-warning-subtle text-warning',
  [EstadoCompra.CONFIRMADA]: 'bg-success-subtle text-success',
  [EstadoCompra.CERRADA]: 'bg-secondary-subtle text-secondary',
  [EstadoCompra.ANULADA]: 'bg-danger-subtle text-danger',
};
