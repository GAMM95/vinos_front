import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { DistribucionService } from '../../../services/logistica/distribucion/distribucion.service';
import { CardBodyComponent, CardComponent, CardHeaderComponent, PaginationComponent, TableDirective, TooltipDirective } from '@coreui/angular';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { DistribucionView } from '../../../models/dto/views/distribucionView';
import { ORIGEN_VINO_BADGE_CLASS, ORIGEN_VINO_LABEL, OrigenVino } from '../../../models/enum/origenVino';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SucursalCbo } from '../../../models/dto/dropdowns/sucursalCbo';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';
import { ComboService } from '../../../services/combos/combo.service';
@Component({
  selector: 'app-consultar-reparto',
  standalone: true,
  imports: [
    CommonModule,
    DataStatePanelComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    TableDirective,
    ReactiveFormsModule,
    FormsModule,
    AppPaginationComponent,
    IconDirective,
    TooltipDirective,
  ],
  templateUrl: './consultar-reparto.component.html',
  styleUrl: './consultar-reparto.component.scss',
})
export class ConsultarRepartoComponent {
  // Data
  repartos: DistribucionView[] = [];

  // Panel
  loading = false;
  totalRegistros = 0;
  errorMessage = '';

  // Paginacion
  paginaActual = 1;
  limite = 10;
  totalPaginas = 1;
  maxPaginasVisibles = 5;

  // Filtros
  idSucursalSeleccionado: number | '' = '';
  fechaInicio?: string;
  fechaFin?: string;
  filtroAplicado = false;

  // Datos
  sucursales: SucursalCbo[] = [];
  filtroFechasForm!: FormGroup;

  // Badges de origen de vino
  origenBadgeClass = ORIGEN_VINO_BADGE_CLASS;
  origenVinoLabel = ORIGEN_VINO_LABEL;

  /** Constructor */
  constructor(
    private logger: LoggerService,
    private notify: NotificationService,
    private distriService: DistribucionService,
    private comboService: ComboService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.initFiltroFechas();
    this.cargarRepartos();
    this.cargarSucursales();
  }

  /** Cargar sucursales */
  cargarSucursales(): void {
    this.comboService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('Error al cargar sucursales', err);
        this.notify.error('Error al cargar sucursales');
      }
    });
  }

  /** Cargar repartos */
  cargarRepartos(pagina = 1, limite = 10): void {
    this.loading = true;
    this.errorMessage = '';
    this.logger.info('📦 Cargando repartos', { pagina, limite });

    this.distriService.listarRepartos(pagina, limite).subscribe({
      next: (data) => {
        this.repartos = data;
        this.totalRegistros = data.length;
        this.loading = false;
        this.logger.info('✅ Repartos cargados correctamente', data);
      },
      error: (err) => {
        console.error(err);
        this.errorMessage = 'Error al cargar el stock';
        this.loading = false;
        this.logger.error('❌ Error al cargar el stock', err);
      }
    });
  }

  /** Filtrar repartos */
  private filtrarRepartos(filtros: {
    idSucursal?: number;
    fechaInicio?: string;
    fechaFin?: string;
    pagina?: number;
    limite?: number;
  }): void {

    const { idSucursal, fechaInicio, fechaFin } = filtros;

    // Al menos un filtro debe estar presente
    if (!idSucursal && !fechaInicio && !fechaFin) {
      this.notify.warning('Seleccione al menos un filtro para filtrar los repartos.');
      return;
    }

    this.loading = true;
    this.repartos = [];
    this.totalRegistros = 0;
    this.filtroAplicado = true;
    this.paginaActual = filtros.pagina ?? 1;

    this.logger.info('🔎 Filtrando repartos', filtros);

    this.distriService.filtrarRepartosPorSucursalORango(filtros).subscribe({
      next: resp => {
        if (resp.mensaje) {
          // Mensaje funcional del backend
          this.notify.warning(resp.mensaje);
          this.repartos = [];
          this.totalRegistros = 0;
        } else {
          // Datos válidos
          this.repartos = this.normalizarLista(resp.repartos);
          this.totalRegistros = resp.repartos.length;
        }

        this.loading = false;
        this.logger.info('✅ Resultado de filtros', this.repartos);
      },
      error: err => {
        this.logger.error('❌ Error al filtrar repartos', err);
        this.notify.error(err.error?.message || 'Ocurrió un error al filtrar los repartos');
        this.repartos = [];
        this.totalRegistros = 0;
        this.loading = false;
      }
    });
  }

  /** Limpiar filtros */
  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros');
    this.filtroFechasForm.reset({
      idSucursal: '',
      fechaInicio: '',
      fechaFin: '',
    }); this.paginaActual = 1;
    this.filtroAplicado = false;
    this.cargarRepartos(1, this.limite);
  }

  /** Filtrar cajas por usuario y/o rango (Admin) */
  aplicarFiltroFechas(): void {
    const { idSucursal, fechaInicio, fechaFin } = this.filtroFechasForm.value;

    this.filtrarRepartos({
      idSucursal: idSucursal ? Number(idSucursal) : undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      pagina: 1,
      limite: this.limite,
    });
  }

  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      idSucursal: [''],
      fechaInicio: [''],
      fechaFin: [''],
    });

    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false;
    });
  }

  /** Helpers */
  normalizarOrigen(origen: string): OrigenVino {
    return origen.toUpperCase() as OrigenVino;
  }

  normalizarLista(data: DistribucionView[]): DistribucionView[] {
    return data.map(reparto => ({
      ...reparto,
      origen: this.normalizarOrigen(reparto.origen as unknown as string),
    }));
  }
  
  /** Cambia la pagina actual */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.paginaActual = pagina;

    // if (this.filtroAplicado) {
    //   const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

    //   this.filtrarCajas({
    //     idUsuario: idUsuario ? Number(idUsuario) : undefined,
    //     fechaInicio: fechaInicio || undefined,
    //     fechaFin: fechaFin || undefined,
    //     pagina: this.paginaActual,
    //     limite: this.limite,
    //   });
    // } else {
    //   this.cargarTodasLasCajas(pagina, this.limite);
    // }
  }


  /** Verificar cualquier cambio en los filtros */
  onFiltroChange() {
    const cambio =
      this.filtrosAplicados.idSucursal !== this.idSucursalSeleccionado ||
      this.filtrosAplicados.fechaInicio !== (this.fechaInicio ?? null) ||
      this.filtrosAplicados.fechaFin !== (this.fechaFin ?? null);

    if (cambio) {
      this.filtroAplicado = false;
    }
  }

  private filtrosAplicados = {
    idSucursal: null as number | null,
    fechaInicio: null as string | null,
    fechaFin: null as string | null,
  };
}
