import { Component, Input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';

@Component({
  selector: 'app-info-panel',
  standalone: true,
  imports: [NgOptimizedImage],
  templateUrl: './info-panel.component.html',
  styleUrls: ['./info-panel.component.scss'],
})
export class InfoPanelComponent {
  @Input() text: string = '';
  @Input() image: string = './assets/images/info.png';
}
