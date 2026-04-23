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
import { VinoView } from '../../../models/dto/views/vinoView';
import { LoggerService } from '../../../core/services/logger.service';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { NotificationService } from '../../../core/services/notification/notification.service';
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

    AppPaginationComponent,
  ],
  templateUrl: './vino.component.html',
  styleUrl: './vino.component.scss',
})
export class VinoComponent {
  loading = true; //  Indica si esta cargando datos en la tabla
  loadingEliminar = false; // Indica si se está eliminando un vino
  errorMessage: string | null = null;
  vinosView: VinoView[] = [];

  searchControl: FormControl = new FormControl('');
  modo: 'crear' | 'editar' = 'crear';
  vinoSeleccionado: Vino | null = null;
  modalVisible = false;

  // Estado del componente confirm dialog
  mostrarConfirmEliminar = false;
  vinoAEliminar: VinoView | null = null;

  // Paginación
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 10;
  maxPaginasVisibles = 3;

  @ViewChild('modalVino') modalVino!: ModalComponent;

  constructor(
    private vinoService: VinoService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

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
        if (!nombre || nombre.trim() === '') {
          this.paginaActual = 1;
          this.cargarVinos();
        } else {
          this.filtrarVinos(nombre.trim());
        }
      });
  }

  cambiarPagina(pagina: number) {
    this.logger.debug(`Cambiando pagina a ${pagina}`);
    this.paginaActual = pagina;
    this.cargarVinos();
  }

  /** Listar vinos */
  cargarVinos(): void {
    this.loading = true;
    this.logger.debug(`🔄 Cargando vinos - página ${this.paginaActual}...`);
    this.vinoService
      .listarVinosPaginados(this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.vinosView = this.normalizarEstados(res.items);
          this.totalPaginas = res.totalPaginas;
          this.totalRegistros = res.total;
          this.paginaActual = res.paginaActual;
          this.loading = false;
          this.errorMessage = null;
          this.logger.info(
            `📄 Página ${this.paginaActual}/${this.totalPaginas} - ${this.vinosView.length} vinos cargados`,
          );
        },
        error: (err) => {
          this.vinosView = [];
          this.loading = false;
          this.errorMessage =
            'No fue posible cargar la información de los vinos registrados en este momento. ' +
            'Verifica tu conexión o intenta nuevamente más tarde.';
          this.logger.error('❌ Error al cargar vinos paginados', err);
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });
  }

  /** Filtrar vinos por nombre*/
  private filtrarVinos(nombre: string) {
    this.loading = true;
    this.logger.info(`🔎 Filtrando vinos por: "${nombre}"`);
    this.vinoService.buscarVinoPorNombre(nombre).subscribe({
      next: (data) => {
        this.vinosView = this.normalizarEstados(data);
        this.loading = false;
        this.logger.info(
          `✅ Se encontraron ${data.length} vinos con "${nombre}"`,
        );
      },
      error: (err) => {
        this.vinosView = [];
        this.loading = false;
        this.logger.error('❌ Error al filtrar vinos', err);
        this.notify.error(err.error?.message || 'Error inesperado');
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
          nombre: v.nombreVino,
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
    this.logger.debug('Cerrando formulario de vino...');
    this.modalVisible = false;
    this.vinoSeleccionado = null;
  }

  /** Mostrar dialogo de confirmación para eliminar vino */
  mostrarConfirmacionEliminar(vino: VinoView) {
    this.logger.debug('🧨 Solicitud de eliminación:', vino.idVino, vino.nombreVino);
    // Fuerza cambio de estado siempre
    this.resetConfirmEliminar();
    setTimeout(() => {
      this.vinoAEliminar = vino;
      this.mostrarConfirmEliminar = true;
    });
  }

  /** Resetear confirmacion de eliminar vino */
  resetConfirmEliminar(): void {
    this.logger.debug('🔁 Reset confirm dialog');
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
        this.logger.debug(`🔄 [Estado] ${res.message}`);
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmEliminar();
          this.cargarVinos();
        } else {
          this.loadingEliminar = false;
          this.notify.warning(res?.message || 'No se pudo eliminar el vino');
          this.logger.warn(res?.message || 'No se pudo eliminar el vino');
        }
      },
      error: (err) => {
        this.logger.error('❌ Error al eliminar vino', err);
        this.resetConfirmEliminar();
        this.notify.error(err.error?.message || 'Error inesperado al eliminar');
      },
    });
  }

  getPaginasVisibles(): (number | string)[] {
    const total = this.totalPaginas;
    const actual = this.paginaActual;
    const max = this.maxPaginasVisibles;

    const paginas: (number | string)[] = [];

    if (total <= max + 2) {
      for (let i = 1; i <= total; i++) paginas.push(i);
      return paginas;
    }

    // Siempre mostrar la primera
    paginas.push(1);

    let inicio = Math.max(2, actual - Math.floor(max / 2));
    let fin = Math.min(total - 1, actual + Math.floor(max / 2));

    // Ajustes cuando estamos cerca de los extremos
    if (actual <= Math.floor(max / 2) + 1) {
      inicio = 2;
      fin = max + 1;
    }

    if (actual >= total - Math.floor(max / 2)) {
      inicio = total - max;
      fin = total - 1;
    }

    if (inicio > 2) paginas.push('...');

    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }

    if (fin < total - 1) paginas.push('...');

    // Siempre mostrar la última
    paginas.push(total);

    return paginas;
  }
}
