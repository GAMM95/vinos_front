export enum Rol {
  Administrador = 'ADMINISTRADOR',
  Vendedor = 'VENDEDOR',
}

export const  ROL_BADGE_CLASS: Record<Rol, string> = {
  [Rol.Administrador]: 'bg-primary-subtle text-primary',
  [Rol.Vendedor]: 'bg-success-subtle text-success'
};

export const ROL_LABEL: Record<Rol, string> = {
  [Rol.Administrador]: 'Administrador',
  [Rol.Vendedor]: 'Vendedor',
};
