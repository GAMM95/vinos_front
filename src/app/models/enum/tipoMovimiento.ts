export enum TipoMovimiento {
  INGRESO = 'INGRESO',
  EGRESO = 'EGRESO',
}

export const TIPO_MOVIMIENTO_BADGE_CLASS: Record<TipoMovimiento, string> = {
  [TipoMovimiento.INGRESO]: 'bg-success-subtle text-success',
  [TipoMovimiento.EGRESO]: 'bg-danger-subtle text-danger'
};

export const TIPO_MOVIMIENTO_LABEL: Record<TipoMovimiento, string> = {
  [TipoMovimiento.INGRESO]: 'Ingreso',
  [TipoMovimiento.EGRESO]: 'Egreso',
};
