export enum EstadoVenta {
    PENDIENTE = 'PENDIENTE',
    CONFIRMADA = 'CONFIRMADA',
    PAGADA = 'PAGADA',
    ANULADA = 'ANULADA',
}

export const ESTADO_VENTA_BADGE_CLASS: Record<EstadoVenta, string> = {
    [EstadoVenta.PENDIENTE]: 'bg-warning-subtle text-warning',
    [EstadoVenta.CONFIRMADA]: 'bg-success-subtle text-success',
    [EstadoVenta.PAGADA]: 'bg-success-subtle text-success',
    [EstadoVenta.ANULADA]: 'bg-danger-subtle text-danger',
};

export const ESTADO_VENTA_LABEL: Record<EstadoVenta, string> = {
    [EstadoVenta.PENDIENTE]: 'Pendiente',
    [EstadoVenta.CONFIRMADA]: 'Confirmada',
    [EstadoVenta.PAGADA]: 'Pagada',
    [EstadoVenta.ANULADA]: 'Anulada',
};