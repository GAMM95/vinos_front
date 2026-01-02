import { Component, Input } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import {
  passwordRules,
  passwordStrength,
} from '../../utils/password/password-rules.util';

@Component({
  selector: 'app-password-strength',
  standalone: true,
  imports: [CommonModule, IconDirective],
  templateUrl: './password-strength.component.html',
  styleUrl: './password-strength.component.scss',
})
export class PasswordStrengthComponent {
  @Input() password = '';
  @Input() touched = false;

  /** Reglas del password */
  get rules() {
    if (!this.touched) return null;
    return passwordRules(this.password);
  }

  /** Fuerza */
  get strength(): number {
    if (!this.touched) return 0;
    return passwordStrength(this.password);
  }

  /** Texto descriptivo */
  get strengthLabel(): string {
    if (!this.touched) return '—';
    if (this.strength <= 2) return 'Débil';
    if (this.strength <= 4) return 'Media';
    return 'Fuerte';
  }

  /** Clase CSS */
  get strengthClass(): string {
    if (this.strength <= 2) return 'bg-danger';
    if (this.strength <= 4) return 'bg-warning';
    return 'bg-success';
  }
}
