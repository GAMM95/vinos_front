import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AlmacenView } from '../../../models/views/almacenView';
import { AlmacenService } from '../../../services/logistica/almacen/almacen.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../models/enum/origenVino';
import { CardBodyComponent, CardComponent, CardHeaderComponent, TableDirective } from '@coreui/angular';
@Component({
  selector: 'app-consultar-mercaderia',
  standalone: true,
  imports: [
    CommonModule,
    TableDirective,
    DataStatePanelComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
  templateUrl: './consultar-mercaderia.component.html',
  styleUrl: './consultar-mercaderia.component.scss',
})
export class ConsultarMercaderiaComponent implements OnInit {
  stockDetallado: AlmacenView[] = [];
  stockPorVino: AlmacenView[] = [];
  stockPorOrigen: AlmacenView[] = [];


  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  normalizarOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }

  loading: boolean = true;
  errorMessage: string | null = null;

  constructor(private almacenService: AlmacenService) { }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos() {
    this.loading = true;
    this.almacenService.listarStockDetallado().subscribe(data => this.stockDetallado = data);
    this.almacenService.listarStockPorVino().subscribe(data => this.stockPorVino = data);
    this.almacenService.listarStockPorOrigen().subscribe(data => {
      this.stockPorOrigen = data;
      this.loading = false;
    });
  }
}
