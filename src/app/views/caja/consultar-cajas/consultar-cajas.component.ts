import { Component, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { ButtonDirective, CardBodyComponent, CardComponent, CardHeaderComponent, ModalBodyComponent, ModalComponent, ModalFooterComponent, ModalHeaderComponent, ModalTitleDirective, TableDirective, TooltipDirective } from '@coreui/angular';
import { CajaView } from '../../../models/dto/views/cajaView';
import { ESTADO_CAJA_BADGE_CLASS, ESTADO_CAJA_LABEL, EstadoCaja } from '../../../models/enum/estadoCaja';
import { CajaService } from '../../../services/caja/caja.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { UsuarioCbo } from '../../../models/dto/dropdowns/usuarioCbo';
import { ComboService } from '../../../services/combos/combo.service';
import { DetalleMovimientosComponent } from '../mis-cajas/detalle-movimientos/detalle-movimientos.component';
import { Caja } from '../../../models/caja';

@Component({
  selector: 'app-consultar-cajas',
  standalone: true,
  imports: [
    CommonModule,
    IconDirective,
    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    AppPaginationComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    TableDirective,
    TooltipDirective,
    ReactiveFormsModule,
    FormsModule,
    ModalComponent,
    ModalBodyComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
    DetalleMovimientosComponent,
  ],
  templateUrl: './consultar-cajas.component.html',
  styleUrl: './consultar-cajas.component.scss',
})
export class ConsultarCajasComponent {
  caja: Caja[] = [];
  cajaSeleccionada: Caja | null = null;
  cajaMovimiento: CajaView | null = null;

  // UI state
  loading = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Datos
  listaCajas: CajaView[] = [];
  filtroFechasForm!: FormGroup;
  usuarios: UsuarioCbo[] = [];

  // Enums / estilos
  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  // Paginacion
  paginaActual = 1;
  limite = 10;
  totalPaginas = 1;
  maxPaginasVisibles = 5;

  // Filtros
  idUsuarioSeleccionado: number | '' = '';
  fechaInicio?: string;
  fechaFin?: string;
  filtroAplicado = false;

  // Modal
  modalMovimientosView = false;

  @ViewChild(DetalleMovimientosComponent) modalDetalleMovimientos!: DetalleMovimientosComponent;

  /** Constructor */
  constructor(private cajaService: CajaService,
    private logger: LoggerService,
    private notify: NotificationService,
    private comboService: ComboService,
    private fb: FormBuilder,
  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    this.initFiltroFechas();
    this.cargarTodasLasCajas();
    this.cargarUsuarios();
  }

  /** Cargar usuarios en combo */
  private cargarUsuarios(): void {
    this.comboService.listarComboUsuarios().subscribe({
      next: data => this.usuarios = data,
      error: err => {
        this.logger.error('Error al cargar usuarios', err);
        this.notify.error('Error al cargar usuarios');
      }
    });
  }

  /** Cargar todas las cajas */
  cargarTodasLasCajas(pagina = 1, limite = 10): void {
    this.loading = true;
    this.errorMessage = null;

    this.logger.info('📦 Cargando todas las cajas', { pagina, limite });

    this.cajaService.listarTotalCajas(pagina, limite).subscribe({
      next: data => {
        this.listaCajas = this.normalizarLista(data);
        this.totalRegistros = data.length;
        this.loading = false;

        this.logger.info('✅ Cajas cargadas correctamente', this.listaCajas);
      },
      error: err => {
        this.loading = false;
        this.errorMessage = 'Error al cargar las cajas';
        this.logger.error('❌ Error al listar cajas', err);
      }
    });
  }

  /** Filtros */
  private filtrarCajas(filtros: {
    idUsuario?: number;
    fechaInicio?: string;
    fechaFin?: string;
    pagina?: number;
    limite?: number;
  }): void {

    const { idUsuario, fechaInicio, fechaFin } = filtros;

    // Al menos un filtro debe estar presente
    if (!idUsuario && !fechaInicio && !fechaFin) {
      this.notify.warning('Seleccione al menos un filtro para filtrar las cajas.');
      return;
    }

    this.loading = true;
    this.listaCajas = [];
    this.totalRegistros = 0;
    this.filtroAplicado = true;
    this.paginaActual = filtros.pagina ?? 1;

    this.logger.info('🔎 Filtrando cajas', filtros);

    this.cajaService.filtrarCajasPorUsuarioORango(filtros).subscribe({
      next: resp => {

        if (resp.mensaje) {
          // Mensaje funcional del backend
          this.notify.warning(resp.mensaje);
          this.listaCajas = [];
          this.totalRegistros = 0;
        } else {
          // Datos válidos
          this.listaCajas = this.normalizarLista(resp.cajas);
          this.totalRegistros = resp.cajas.length;
        }

        this.loading = false;
        this.logger.info('✅ Resultado de filtros', this.listaCajas);
      },
      error: err => {
        this.logger.error('❌ Error al filtrar cajas', err);
        this.notify.error(err.error?.message || 'Ocurrió un error inesperado al filtrar cajas');
        this.listaCajas = [];
        this.totalRegistros = 0;
        this.loading = false;
      }
    });
  }

  /** Filtrar cajas por usuario y/o rango (Admin) */
  aplicarFiltroFechas(): void {
    const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

    this.filtrarCajas({
      idUsuario: idUsuario ? Number(idUsuario) : undefined,
      fechaInicio: fechaInicio || undefined,
      fechaFin: fechaFin || undefined,
      pagina: 1,
      limite: this.limite,
    });
  }

  /** Filtros */
  // Inicializar el filtro de fechas
  private initFiltroFechas(): void {
    this.filtroFechasForm = this.fb.group({
      idUsuario: [''],
      fechaInicio: [''],
      fechaFin: [''],
    });

    this.filtroFechasForm.valueChanges.subscribe(() => {
      this.filtroAplicado = false;
    });
  }

  /** Limpiar filtros */
  limpiarFiltros(): void {
    this.logger.debug('🧹 Limpiando filtros');
    this.filtroFechasForm.reset({
      idUsuario: '',
      fechaInicio: '',
      fechaFin: '',
    }); this.paginaActual = 1;
    this.filtroAplicado = false;
    this.cargarTodasLasCajas(1, this.limite);
  }

  /** Abrir modal de movimientos */
  visualizarMovimientos(caja: CajaView): void {
    this.logger.debug(`🔎 Detalle movimientos de caja ${caja.codCaja}`);
    this.cajaMovimiento = caja;
    this.modalMovimientosView = true; // esto activa el modal
    // detalleMovimientosComponent se carga automáticamente vía ngOnChanges
  }

  cerrarModalMovimientos() {
    this.logger.debug('🔎 Cerrando modal de detalle de movimientos');
    this.modalMovimientosView = false;
  }

  /** Helpers */
  normalizarEstado(estado: string): EstadoCaja {
    return estado.toUpperCase() as EstadoCaja;
  }

  private normalizarLista(data: CajaView[]): CajaView[] {
    return data.map(caja => ({
      ...caja,
      estado: this.normalizarEstado(caja.estado as unknown as string)
    }));
  }

  /** Cambia la pagina actual */
  cambiarPagina(pagina: number): void {
    if (pagina < 1 || pagina > this.totalPaginas) return;

    this.paginaActual = pagina;

    if (this.filtroAplicado) {
      const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

      this.filtrarCajas({
        idUsuario: idUsuario ? Number(idUsuario) : undefined,
        fechaInicio: fechaInicio || undefined,
        fechaFin: fechaFin || undefined,
        pagina: this.paginaActual,
        limite: this.limite,
      });
    } else {
      this.cargarTodasLasCajas(pagina, this.limite);
    }
  }

  /** Verificar cualquier cambio en los filtros */
  onFiltroChange() {
    const cambio =
      this.filtrosAplicados.idUsuario !== this.idUsuarioSeleccionado ||
      this.filtrosAplicados.fechaInicio !== (this.fechaInicio ?? null) ||
      this.filtrosAplicados.fechaFin !== (this.fechaFin ?? null);

    if (cambio) {
      this.filtroAplicado = false;
    }
  }

  private filtrosAplicados = {
    idUsuario: null as number | null,
    fechaInicio: null as string | null,
    fechaFin: null as string | null,
  };

}
