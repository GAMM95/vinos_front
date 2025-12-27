import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InfoPanelComponent } from '../info-panel/info-panel.component';
import { WarnPanelComponent } from '../warn-panel/warn-panel.component';
import { ErrorPanelComponent } from '../error-panel/error-panel.component';

@Component({
  selector: 'app-data-state-panel',
  standalone: true,
  imports: [CommonModule, InfoPanelComponent, WarnPanelComponent, ErrorPanelComponent],
  templateUrl: './data-state-panel.component.html',
  styleUrl: './data-state-panel.component.scss',
})
export class DataStatePanelComponent {
  @Input() loading = false;
  @Input() totalItems = 0;
  @Input() error: string | null = null;
  @Input() infoText = '';
  @Input() emptyText = 'No existen registros.';
  @Input() emptyImage = './assets/images/warn.png';
}
