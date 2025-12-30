import { AbstractControl, ValidationErrors } from '@angular/forms';

export function soloDigitos(control: AbstractControl): ValidationErrors | null {
  if (control.value === null || control.value === '') {
    return null;
  }

  return /^[0-9]+$/.test(control.value) ? null : { soloDigitos: true };
}
