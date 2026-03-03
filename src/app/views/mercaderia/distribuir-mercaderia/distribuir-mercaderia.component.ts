import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, TableDirective, TooltipDirective } from '@coreui/angular';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL } from '../../../models/enum/origenVino';
import { AlmacenView } from '../../../models/views/almacenView';
import { AlmacenService } from '../../../services/logistica/almacen/almacen.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { FormDistribucionComponent } from '../consultar-mercaderia/form-distribucion/form-distribucion.component';
@Component({
  selector: 'app-distribuir-mercaderia',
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
    TooltipDirective,
    IconDirective,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
    FormDistribucionComponent,
  ],
  templateUrl: './distribuir-mercaderia.component.html',
  styleUrl: './distribuir-mercaderia.component.scss',
})
export class DistribuirMercaderiaComponent implements OnInit {

  // Data
  stockDetallado: AlmacenView[] = [];

  loading = false;
  totalRegistros = 0;
  errorMessage = '';

  // Modal
  modalDistribucion = false;
  productoSeleccionado: AlmacenView | null = null;

  // Seguridad / roles
  isAdmin = false;

  // Badges de origen de vino
  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  @ViewChild(FormDistribucionComponent) formDistribucion!: FormDistribucionComponent;

  constructor(private almacenService: AlmacenService, private logger: LoggerService, private notify: NotificationService) { }

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos() {
    this.loading = true;
    this.errorMessage = '';

    this.almacenService.listarStockDetallado().subscribe({
      next: (data) => {
        this.stockDetallado = data;
        this.totalRegistros = data.length;
        this.loading = false;
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Error al cargar el stock';
        this.loading = false;
      }
    });
  }

  /** Distribuir producto */
  distribuirProducto(): void {
    this.logger.info('🛒 Distribuyendo producto');
    this.formDistribucion.registrarDistribucion();
  }

  /** Enviar formulario de distribución */
  enviarDistribucion(data: any): void {
    this.logger.info('📦 Enviando distribución', data);

    // Aquí llama al servicio de distribución

    this.cerrarModalDistribucion();
  }

  /** Abrir modal de distribucion */
  mostrarModalDistribucion(producto: AlmacenView) {
    this.logger.info('🛒 Mostrando modal de distribucion');
    this.productoSeleccionado = producto;
    this.modalDistribucion = true;
  }

  /** Cerrar modal de distribucion */
  cerrarModalDistribucion(): void {
    this.logger.info('❌ Cerrando modal de distribucion');
    this.modalDistribucion = false;
  }
}
