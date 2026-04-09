import { Component, inject, ViewChild } from '@angular/core';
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
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { map, startWith, switchMap } from 'rxjs';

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

  loading = false;
  errorMessage: string | null = null;

  totalRegistros = 0;
  totalPaginas = 1;

  listaCajas: CajaView[] = [];
  filtroFechasForm!: FormGroup;
  usuarios: UsuarioCbo[] = [];

  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  paginaActual = 1;
  limite = 5;
  maxPaginasVisibles = 3;

  idUsuarioSeleccionado: number | '' = '';
  fechaInicio?: string;
  fechaFin?: string;
  filtroAplicado = false;

  modalMovimientosView = false;

  @ViewChild(DetalleMovimientosComponent) modalDetalleMovimientos!: DetalleMovimientosComponent;

  private webSocketService = inject(WebsocketService);

  private refresh$ = this.webSocketService.caja$.pipe(
    map(() => void 0)
  );

  constructor(
    private cajaService: CajaService,
    private logger: LoggerService,
    private notify: NotificationService,
    private comboService: ComboService,
    private fb: FormBuilder,
  ) { }

  ngOnInit(): void {
    this.initFiltroFechas();
    this.webSocketService.connect();
    this.initStreams();
    this.cargarUsuarios();
  }

  private cargarUsuarios(): void {
    this.comboService.listarComboUsuarios().subscribe({
      next: data => this.usuarios = data,
      error: err => {
        this.logger.error('Error al cargar usuarios', err);
        this.notify.error('Error al cargar usuarios');
      }
    });
  }

  private initStreams(): void {
    this.logger.info('📡 Suscribiendo stream de cajas');

    this.refresh$
      .pipe(
        startWith(void 0),
        switchMap(() => {

          if (this.filtroAplicado) {
            const { idUsuario, fechaInicio, fechaFin } = this.filtroFechasForm.value;

            return this.cajaService.filtrarCajasPorUsuarioORango({
              idUsuario: idUsuario ? Number(idUsuario) : undefined,
              fechaInicio: fechaInicio || undefined,
              fechaFin: fechaFin || undefined,
              pagina: this.paginaActual,
              limite: this.limite,
            });
          }

          return this.cajaService.listarTotalCajas(this.paginaActual, this.limite);
        })
      )
      .subscribe({
        next: (resp: any) => {

          if (this.filtroAplicado) {
            if (resp.mensaje) {
              this.listaCajas = [];
              this.totalRegistros = 0;
              this.totalPaginas = 1;
            } else {
              this.listaCajas = this.normalizarLista(resp.data ?? []);
              this.totalRegistros = resp.totalRegistros ?? 0;
              this.totalPaginas = resp.totalPaginas ?? 1;
            }
          } else {
            this.listaCajas = this.normalizarLista(resp.data ?? []);
            this.totalRegistros = resp.totalRegistros ?? 0;
            this.totalPaginas = resp.totalPaginas ?? 1;
          }

          this.logger.info('✅ Cajas actualizadas en tiempo real');
        },
        error: (err) => {
          this.logger.error('❌ Error en stream de cajas', err);
        }
      });
  }

  cargarTodasLasCajas(pagina = 1, limite = 5): void {
    this.loading = true;
    this.errorMessage = null;

    this.cajaService.listarTotalCajas(pagina, limite).subscribe({
      next: resp => {
        this.listaCajas = this.normalizarLista(resp.data ?? []);
        this.totalRegistros = resp.totalRegistros ?? 0;
        this.totalPaginas = resp.totalPaginas ?? 1;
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

  private filtrarCajas(filtros: {
    idUsuario?: number;
    fechaInicio?: string;
    fechaFin?: string;
    pagina?: number;
    limite?: number;
  }): void {

    const { idUsuario, fechaInicio, fechaFin } = filtros;

    if (!idUsuario && !fechaInicio && !fechaFin) {
      this.notify.warning('Seleccione al menos un filtro para filtrar las cajas.');
      return;
    }

    this.loading = true;
    this.listaCajas = [];
    this.totalRegistros = 0;
    this.totalPaginas = 1;
    this.filtroAplicado = true;
    this.paginaActual = filtros.pagina ?? 1;

    this.cajaService.filtrarCajasPorUsuarioORango(filtros).subscribe({
      next: resp => {

        if (!resp.success) {
          // 👇 mensaje real del backend
          this.notify.warning(resp.message);

          this.listaCajas = [];
          this.totalRegistros = 0;
          this.totalPaginas = 1;
        } else {
          this.listaCajas = this.normalizarLista(resp.data ?? []);
          this.totalRegistros = resp.totalRegistros ?? 0;
          this.totalPaginas = resp.totalPaginas ?? 1;
        }

        this.loading = false;
      },
      error: err => {
        this.logger.error('❌ Error al filtrar cajas', err);

        this.notify.error(
          err.error?.message || 'Ocurrió un error inesperado al filtrar cajas'
        );

        this.listaCajas = [];
        this.totalRegistros = 0;
        this.totalPaginas = 1;
        this.loading = false;
      }
    });
  }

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

  limpiarFiltros(): void {
    this.filtroFechasForm.reset({
      idUsuario: '',
      fechaInicio: '',
      fechaFin: '',
    });

    this.paginaActual = 1;
    this.filtroAplicado = false;
    this.cargarTodasLasCajas(1, this.limite);
  }

  visualizarMovimientos(caja: CajaView): void {
    this.cajaMovimiento = caja;
    this.modalMovimientosView = true;
  }

  cerrarModalMovimientos() {
    this.modalMovimientosView = false;
  }

  normalizarEstado(estado: string): EstadoCaja {
    return estado.toUpperCase() as EstadoCaja;
  }

  private normalizarLista(data: CajaView[]): CajaView[] {
    return data.map(caja => ({
      ...caja,
      estado: this.normalizarEstado(caja.estado as unknown as string)
    }));
  }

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