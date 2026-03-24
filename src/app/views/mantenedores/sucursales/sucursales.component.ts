import { Component, ViewChild } from '@angular/core';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import {
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalToggleDirective,
  ButtonDirective,
  TooltipDirective,
} from '@coreui/angular';

import { SucursalFormComponent } from './sucursal-form/sucursal-form.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { SucursalService } from '../../../services/mantenedores/sucursal/sucursal.service';
import { EstadoSucursal, Sucursal } from '../../../models/sucursal';
import { LoggerService } from '../../../core/services/logger.service';
import { SucursalView } from '../../../models/dto/views/sucursalView';
import { NotificationService } from '../../../core/services/notification/notification.service';

@Component({
  selector: 'app-sucursales',
  standalone: true,
  imports: [
    CommonModule,
    IconDirective,
    DataStatePanelComponent,
    FormsModule,
    ReactiveFormsModule,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalToggleDirective,
    ButtonDirective,
    TooltipDirective,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    SucursalFormComponent,
  ],
  templateUrl: './sucursales.component.html',
  styleUrl: './sucursales.component.scss',
})
export class SucursalesComponent {
  sucursales: Sucursal[] = [];
  loading = true;
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  sucursalSeleccionado: Sucursal | null = null;
  modalVisible = false;

  mostrarSegundoBoton = false;

  @ViewChild('modalSucursal') modalSucursal!: ModalComponent;

  constructor(
    private sucursalService: SucursalService,
    private logger: LoggerService,
    private sanitizer: DomSanitizer,
    private notify: NotificationService,
  ) { }

  ngOnInit(): void {
    this.setupSearch();
  }

  ngAfterViewInit(): void {
    this.cargarSucursales();
  }

  private setupSearch() {
    this.searchControl.valueChanges.subscribe((nombre: string) => {
      if (!nombre) {
        this.cargarSucursales();
      } else {
        this.filtrarSucursales(nombre);
      }
    });
  }

  /** Cargar sucursales y mapear SucursalView -> Sucursal */
  cargarSucursales(): void {
    this.loading = true;
    this.errorMessage = null;

    this.sucursalService.listarSucursales().subscribe({
      next: (data: SucursalView[]) => {
        this.sucursales = data.map((sucView) =>
          this.mapSucursalViewToSucursal(sucView)
        );
        this.loading = false;
        this.logger.info(`✅ Se cargaron ${data.length} sucursales`);
      },
      error: (err) => {
        this.sucursales = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar las sucursales. Verifica tu conexión o intenta nuevamente.';
        this.logger.error('❌ Error al cargar sucursales', err);
        this.notify.error(err.error?.message || 'Error inesperado');
      },
    });
  }

  /** Filtrar sucursales */
  filtrarSucursales(nombre: string) {
    this.loading = true;
    this.logger.info(`🔎 Filtrando sucursales por: "${nombre}"`);

    this.sucursalService.filtrarSucursalPorNombre(nombre).subscribe({
      next: (data: SucursalView[] | undefined) => {
        // Aseguramos que data sea un array, aunque sea undefined
        const sucursalesData = data || [];
        this.sucursales = sucursalesData.map((sucView) =>
          this.mapSucursalViewToSucursal(sucView)
        );
        this.loading = false;
        this.logger.info(
          `✅ Resultados encontrados: ${this.sucursales.length}`
        );
      },
      error: (err) => {
        this.sucursales = [];
        this.loading = false;
        this.logger.error('❌ Error al filtrar sucursales', err);
        this.notify.error(err.error?.message || 'Error inesperado');
      },
    });
  }

  /** Mapear SucursalView a Sucursal */
  private mapSucursalViewToSucursal(sucView: SucursalView): Sucursal {
    this.logger.debug('📥 Mapeando SucursalView a Sucursal...');
    const suc: Sucursal = {
      idSucursal: sucView.idSucursal,
      nombre: sucView.nombreSucursal,
      ubicacion: sucView.ubicacionSucursal,
      latitud: sucView.latitudSucursal,
      longitud: sucView.longitudSucursal,
      estado: sucView.estadoSucursal as EstadoSucursal,
      mapaUrl: this.buildMapaUrl({
        latitud: sucView.latitudSucursal,
        longitud: sucView.longitudSucursal,
      }),
    };
    return suc;
  }

  mostrarFormularioSucursal(s?: Sucursal) {
    this.logger.debug('Abriendo formulario de sucursal...');
    this.logger.info('📝 Datos de sucursal:', s);
    this.sucursalSeleccionado = s ? { ...s } : null;
    this.modo = s ? 'editar' : 'crear';
    this.modalVisible = true;
    this.mostrarSegundoBoton = !!s;
  }

  cerrarFormularioSucursal() {
    this.logger.debug('Cerrando formulario de sucursal...');
    this.modalVisible = false;
    this.sucursalSeleccionado = null;
  }

  /** Generar URL de mapa */
  private buildMapaUrl(suc: {
    latitud?: number;
    longitud?: number;
  }): SafeResourceUrl {
    if (!suc.latitud || !suc.longitud) return '';
    const url = `https://www.google.com/maps?q=${suc.latitud},${suc.longitud}&hl=es&z=15&output=embed`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  /** Helpers */
  getImageNombre(nombre?: string): string {
    return (nombre ?? 'sucursal-default').toLowerCase();
  }
}
