import { AbstractControl, ValidationErrors } from '@angular/forms';
import { passwordRules } from '../password/password-rules.util';

export function passwordFuerte(
  control: AbstractControl
): ValidationErrors | null {
  const value = control.value || '';

  if (!value) return null;

  const rules = passwordRules(value);
  const errors: ValidationErrors = {};
  
  if (!rules.minLength) errors['minLength'] = true;
  if (!rules.upperCase) errors['upperCase'] = true;
  if (!rules.lowerCase) errors['lowerCase'] = true;
  if (!rules.number) errors['number'] = true;
  if (!rules.symbol) errors['symbol'] = true;

  return Object.keys(errors).length ? errors : null;
}
