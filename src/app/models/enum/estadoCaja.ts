export enum EstadoCaja {
    ABIERTA = 'ABIERTA',
    CERRADA = 'CERRADA',
}

export const ESTADO_CAJA_BADGE_CLASS: Record<EstadoCaja, string> = {
    [EstadoCaja.ABIERTA]: 'bg-success-subtle text-success',
    [EstadoCaja.CERRADA]: 'bg-danger-subtle text-danger',
};

export const ESTADO_CAJA_LABEL: Record<EstadoCaja, string> = {
    [EstadoCaja.ABIERTA]: 'Abierta',
    [EstadoCaja.CERRADA]: 'Cerrada',
};
