export enum OrigenVino {
  CASCAS = 'CASCAS',
  ICA = 'ICA',
}

export const ORIGEN_VINO_BADGE_CLASS: Record<OrigenVino, string> = {
  [OrigenVino.CASCAS]: 'bg-primary-subtle text-primary',
  [OrigenVino.ICA]: 'bg-success-subtle text-success'
};

export const ORIGEN_VINO_LABEL: Record<OrigenVino, string> = {
  [OrigenVino.CASCAS]: 'Cascas',
  [OrigenVino.ICA]: 'Ica',
};
