import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
@Component({
  selector: 'app-mis-ventas',
  imports: [CommonModule, DataStatePanelComponent, EmptyResultsComponent, LoadingSpinnerComponent],
  templateUrl: './mis-ventas.component.html',
  styleUrl: './mis-ventas.component.scss',
})
export class MisVentasComponent {

  // Propiedades
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

}
