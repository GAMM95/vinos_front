export enum EstadoStock {
  DISPONIBLE = 'DISPONIBLE',
  BAJO_STOCK = 'BAJO_STOCK',
  AGOTADO = 'AGOTADO',
}

export const ESTADO_STOCK_BADGE_CLASS: Record<EstadoStock, string> = {
  [EstadoStock.DISPONIBLE]: 'bg-success-subtle text-success',
  [EstadoStock.BAJO_STOCK]: 'bg-warning-subtle text-warning',
  [EstadoStock.AGOTADO]: 'bg-danger-subtle text-danger',
};

export const ESTADO_STOCK_LABEL: Record<EstadoStock, string> = {
  [EstadoStock.DISPONIBLE]: 'Disponible',
  [EstadoStock.BAJO_STOCK]: 'Bajo stock',
  [EstadoStock.AGOTADO]: 'Agotado',
};
