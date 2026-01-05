import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ColorModeService } from '@coreui/angular';

@Component({
  selector: 'app-eye-toggle',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './eye-toggle.component.html',
  styleUrls: ['./eye-toggle.component.scss'],
})
export class EyeToggleComponent {
  readonly colorModeService = inject(ColorModeService);

  @Input() inputRef!: HTMLInputElement;
  visible = false;

  toggleVisibility() {
    if (!this.inputRef) return;
    this.visible = !this.visible;
    this.inputRef.type = this.visible ? 'text' : 'password';
  }

  /** Método privado para reiniciar el ojo */
  resetEye(): void {
    this.visible = false;
    if (this.inputRef) this.inputRef.type = 'password';
  }
}
