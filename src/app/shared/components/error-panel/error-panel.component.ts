import { Component, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-error-panel',
  standalone: true,
  imports: [CommonModule, NgOptimizedImage],
  templateUrl: './error-panel.component.html',
  styleUrl: './error-panel.component.scss',
})
export class ErrorPanelComponent {
  @Input() text = 'Ha ocurrido un error inesperado.';
  @Input() image: string = './assets/images/error.png';
}
