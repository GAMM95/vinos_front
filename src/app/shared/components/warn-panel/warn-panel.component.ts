import { Component, Input } from '@angular/core';
import { CommonModule, NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-warn-panel',
  standalone: true,
  imports: [CommonModule, NgOptimizedImage],
  templateUrl: './warn-panel.component.html',
  styleUrl: './warn-panel.component.scss',
})
export class WarnPanelComponent {
  @Input() text: string = '';
  @Input() image: string = './assets/images/warn.png';
}
