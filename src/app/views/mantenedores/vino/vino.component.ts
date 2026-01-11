import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Vino, EstadoVino } from '../../../models/vino';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';
import { VinoService } from '../../../services/mantenedores/vino/vino.service';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import {
  TableDirective,
  TooltipDirective,
  BadgeComponent,
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  ModalComponent,
  ModalBodyComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ModalModule,
  ButtonDirective,
} from '@coreui/angular';
import { VinoFormComponent } from './vino-form/vino-form.component';
import { VinoView } from '../../../models/views/vinoView';
import { LoggerService } from '../../../core/services/logger.service';

@Component({
  selector: 'app-vino',
  standalone: true,
  imports: [
    CommonModule,
    TableDirective,
    TooltipDirective,
    BadgeComponent,

    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,

    ReactiveFormsModule,
    FormsModule,
    DataStatePanelComponent,
    IconDirective,

    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,

    ModalModule,
    ButtonDirective,
    VinoFormComponent,
    ConfirmDialogComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
  templateUrl: './vino.component.html',
  styleUrl: './vino.component.scss',
})
export class VinoComponent {
  vinos: VinoView[] = [];
  loading = true; //  Indica si esta cargando datos en la tabla
  loadingEliminar = false; // Indica si se está eliminando un vino
  errorMessage: string | null = null;

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  vinoSeleccionado: Vino | null = null;
  modalVisible = false;

  // Estado del componente confirm dialog
  mostrarConfirmEliminar = false;
  vinoAEliminar: VinoView | null = null;

  @ViewChild('modalVino') modalVino!: ModalComponent;

  constructor(private vinoService: VinoService, private logger: LoggerService) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.setupSearch();
  }

  /** Cargar vinos después de inicializar vista */
  ngAfterViewInit(): void {
    this.cargarVinos();
  }

  /** Comportamiento de la búsqueda */
  private setupSearch() {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((nombre: string) => {
        if (!nombre) {
          this.cargarVinos();
        } else {
          this.filtrarVinos(nombre);
        }
      });
  }

  /** Listar vinos */
  cargarVinos(): void {
    this.loading = true;
    this.errorMessage = null;
    this.vinoService.listarVinos().subscribe({
      next: (data: VinoView[]) => {
        this.vinos = this.normalizarEstados(data);
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} vinos`);
      },
      error: (err) => {
        this.vinos = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de los vinos registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        alert('Error al cargar vinos.');
        console.error('❌ Error al cargar vinos', err);
      },
    });
  }

  /** Filtrar vinos por nombre*/
  filtrarVinos(nombre: string) {
    this.loading = true;
    console.info(`🔎 Filtrando vinos por: "${nombre}"`);

    // Filtrado desde el backend para eficiencia:
    this.vinoService.buscarVinoPorNombre(nombre).subscribe({
      next: (data: VinoView[]) => {
        this.vinos = this.normalizarEstados(data);
        this.loading = false;
        console.log(`✅ Resultados encontrados: ${this.vinos.length}`);
      },
      error: (err) => {
        this.vinos = [];
        this.loading = false;
        console.error('❌ Error al filtrar vinos', err);
      },
    });
  }

  /** Normalizar estado de vinos (DISPONIBLE, AGOTADO, INACTIVO) */
  private normalizarEstados(data: VinoView[]): VinoView[] {
    return data.map((v) => ({
      ...v,
      estadoVino: v.estadoVino?.toUpperCase() as EstadoVino,
    }));
  }

  /** Mapeo del estado y su color  */
  getColorEstado(estado?: EstadoVino): string {
    switch (estado) {
      case 'REGISTRADO':
        return 'secondary';
      case 'DISPONIBLE':
        return 'success';
      case 'AGOTADO':
        return 'warning';
      case 'INACTIVO':
        return 'danger';
      default:
        return 'info';
    }
  }

  /** Abrir formulario de vino */
  mostrarFormularioVino(v?: VinoView) {
    this.logger.debug('Abriendo formulario de vino...');
    this.vinoSeleccionado = v
      ? {
          idVino: v.idVino,
          nombre: v.nombre,
          descripcion: v.descripcionVino,
          categoria: {
            idCategoria: v.idCategoria,
            nombreCategoria: v.nombreCategoria,
          },
          estado: v.estadoVino,
        }
      : null;
    this.modo = v ? 'editar' : 'crear';
    this.modalVisible = true;
  }

  /** Cerrar formulario de vino */
  cerrarFormularioVino() {
    console.log('Cerrando formulario de vino...');
    this.modalVisible = false;
    this.vinoSeleccionado = null;
  }

  /** Mostrar dialogo de confirmación para eliminar vino */
  mostrarConfirmacionEliminar(vino: VinoView) {
    console.log('🧨 Solicitud de eliminación:', vino.idVino, vino.nombre);
    // Fuerza cambio de estado siempre
    this.resetConfirmEliminar();
    setTimeout(() => {
      this.vinoAEliminar = vino;
      this.mostrarConfirmEliminar = true;
    });
  }

  /** Resetear confirmacion de eliminar vino */
  resetConfirmEliminar(): void {
    console.log('🔁 Reset confirm dialog');
    this.mostrarConfirmEliminar = false;
    this.vinoAEliminar = null;
    this.loadingEliminar = false;
  }

  /** Eliminar vino */
  confirmarEliminarVino(): void {
    if (!this.vinoAEliminar) return;

    this.loadingEliminar = true;

    this.vinoService.eliminarVino(this.vinoAEliminar.idVino).subscribe({
      next: (res) => {
        if (res?.success) {
          this.resetConfirmEliminar();
          this.cargarVinos();
        } else {
          this.loadingEliminar = false;
          alert(res?.message || 'No se pudo eliminar el vino');
        }
      },
      error: (err) => {
        console.error('❌ Error al eliminar vino', err);
        this.resetConfirmEliminar();
        alert(err.error?.message || 'Error inesperado al eliminar');
      },
    });
  }
}
