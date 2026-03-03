export enum EstadoRegistro {
  ACTIVO = 'ACTIVO',
  INACTIVO = 'INACTIVO',
}

export const ESTADO_REGISTRO_BADGE_CLASS: Record<EstadoRegistro, string> = {
  [EstadoRegistro.ACTIVO]: 'bg-success-subtle text-success',
  [EstadoRegistro.INACTIVO]: 'bg-danger-subtle text-danger',
};

export const ESTADO_REGISTRO_LABEL: Record<EstadoRegistro, string> = {
  [EstadoRegistro.ACTIVO]: 'Activo',
  [EstadoRegistro.INACTIVO]: 'Inactivo',
};