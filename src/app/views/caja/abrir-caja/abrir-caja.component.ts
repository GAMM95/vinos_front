import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { IconDirective } from '@coreui/icons-angular';
import {
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  TableDirective,
  ModalComponent,
  ModalTitleDirective,
  ModalHeaderComponent,
  ModalFooterComponent,
  ModalBodyComponent,
  TooltipDirective,
  ButtonDirective,
} from '@coreui/angular';

import { DataStatePanelComponent } from '../../../shared/components/data-state-panel/data-state-panel.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';

import { CajaService } from '../../../services/caja/caja.service';
import { ComboService } from '../../../services/combos/combo.service';
import { LoginService } from '../../../auth/services/login/login.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { DetalleMovimientosComponent } from '../mis-cajas/detalle-movimientos/detalle-movimientos.component';
import { SucursalCbo } from '../../../models/dropdowns/sucursalCbo';
import { CajaView } from '../../../models/views/cajaView';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  ESTADO_CAJA_BADGE_CLASS,
  ESTADO_CAJA_LABEL,
  EstadoCaja
} from '../../../models/enum/estadoCaja';
import { MovimientosView } from '../../../models/views/movimientosView';
import { MovimientosService } from '../../../services/movimientos/movimientos.service';

@Component({
  selector: 'app-abrir-caja',
  standalone: true,
  imports: [
    CommonModule,
    IconDirective,
    DataStatePanelComponent,
    LoadingSpinnerComponent,
    EmptyResultsComponent,
    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,
    TableDirective,
    ReactiveFormsModule,
    ModalComponent,
    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
    DetalleMovimientosComponent,
    TooltipDirective,
    ConfirmDialogComponent,
  ],
  templateUrl: './abrir-caja.component.html',
  styleUrl: './abrir-caja.component.scss',
})
export class AbrirCajaComponent implements OnInit {

  // UI state
  modalVisible = false;
  loading = false;
  loadingCerrar = false;
  loadingMovimientos = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Seguridad / roles
  isAdmin = false;

  // Datos
  sucursales: SucursalCbo[] = [];
  cajaView: CajaView[] = [];

  detalleMovimientos: MovimientosView[] = [];
  cajaMovimiento: CajaView | null = null;

  // Estadop del componente confirm dialog
  mostrarConfirmCerrar = false;
  cajaACerrar: CajaView | null = null;

  // Código de caja (SOLO INFORMATIVO)
  codigoCaja = '';

  // Otros
  esAdmin = true;

  // Formulario
  formCaja!: FormGroup;

  // Modal
  modalMovimientosView = false;

  @ViewChild(DetalleMovimientosComponent) modalDetalleMovimientos!: DetalleMovimientosComponent;


  // Enums / estilos
  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  constructor(
    private fb: FormBuilder,
    private cajaService: CajaService,
    private combosService: ComboService,
    private movimientosService: MovimientosService,
    private loginService: LoginService,
    private logger: LoggerService,
    private notify: NotificationService
  ) { }

  // CICLO DE VIDA
  ngOnInit(): void {
    this.validarRol();
    this.inicializarFormulario();
    this.mostrarSiguienteCodCaja();
    this.cargarMisCajas();

    if (this.isAdmin) {
      this.cargarSucursales();
    }
  }

  // FORMULARIO
  private inicializarFormulario(): void {
    const group: any = {
      montoInicial: [null, [Validators.required, Validators.min(0)]]
    };
    // Solo admins tienen sucursal
    if (this.isAdmin) {
      group.idSucursal = [null, Validators.required];
    }
    this.formCaja = this.fb.group(group);
  }

  // SEGURIDAD
  validarRol(): void {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  // CÓDIGO DE CAJA (INFORMATIVO)
  mostrarSiguienteCodCaja(): void {
    this.logger.info('📦 Solicitando siguiente código de caja...');

    this.cajaService.obtenerSiguienteCodigoCaja()
      .subscribe({
        next: res => {
          this.logger.debug('✅ Respuesta backend:', res);

          if (res.success && res.data?.codCaja) {
            this.codigoCaja = res.data.codCaja;
            this.logger.info(`🆕 Código de caja generado: ${this.codigoCaja}`);
          } else {
            this.logger.warn('⚠️ Respuesta sin código de caja', res);
            this.codigoCaja = '—';
          }
        },
        error: err => {
          this.logger.error('❌ Error al obtener código de caja', err);
          this.codigoCaja = '—';
        }
      });
  }

  /** Cargar combo de sucursales */
  cargarSucursales(): void {
    this.combosService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('❌ Error al cargar sucursales', err);
        this.notify.error('No se pudieron cargar las sucursales');
      }
    });
  }

  // CAJA ABIERTA
  cargarMisCajas(): void {
    this.loading = true;

    this.logger.info('📦 Cargando mi última caja abierta...');
    this.cajaService.obtenerMiUltimaCajaAbierta().subscribe({
      next: caja => {
        if (caja) {
          caja.estado = this.normalizarEstado(caja.estado as unknown as string);
          this.cajaView = [caja];
          this.totalRegistros = 1;
        } else {
          this.cajaView = [];
          this.totalRegistros = 0;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Error al cargar la última caja abierta';
      }
    });
  }

  // ACCIONES
  abrirCaja(): void {
    this.formCaja.markAllAsTouched();

    if (this.formCaja.invalid) {
      if (this.isAdmin && this.formCaja.get('idSucursal')?.invalid) {
        this.notify.warning('Debe seleccionar una sucursal');
      } else {
        this.notify.warning('Ingrese un monto inicial válido');
      }
      return;
    }

    const payload: any = {
      saldoInicial: this.formCaja.value.montoInicial
    };

    if (this.isAdmin) {
      payload.sucursal = {
        idSucursal: this.formCaja.value.idSucursal
      };
    }

    this.cajaService.abrirCaja(payload).subscribe({
      next: res => {
        if (res.success) {
          this.notify.success(res.message);
          this.formCaja.reset();
          this.mostrarSiguienteCodCaja();
          this.cargarMisCajas();
        } else {
          this.notify.warning(res.message);
          this.logger.warn('⚠️ No se pudo abrir la caja');
        }
      },
      error: err => {
        this.logger.error('❌ Error al abrir caja', err);
        this.notify.error(err.error?.message ?? 'No se pudo abrir la caja');
      }
    });
  }

  /** Abrir modal de movimientos */
  visualizarMovimientos(caja: CajaView): void {
    this.logger.debug(`🔎 Detalle movimientos de caja ${caja.codCaja}`);
    this.cajaMovimiento = caja;
    this.modalMovimientosView = true; // esto activa el modal
    // detalleMovimientosComponent se carga automáticamente vía ngOnChanges
  }

  /** Cerrar modal de movimientos */
  cerrarModalMovimientos() {
    this.logger.debug('🔎 Cerrando modal de detalle de movimientos');
    this.modalMovimientosView = false;
  }

  /** Mostrar dialogo de confirmación para cerrar caja */
  mostrarConfirmacionCerrar(caja: CajaView) {
    this.logger.debug(
      '🧨 Solicitud de cerrar:',
      caja.idCaja,
      caja.codCaja,
    );
    // Fuerza cambio de estado siempre
    this.resetConfirmCerrar();
    setTimeout(() => {
      this.cajaACerrar = caja;
      this.mostrarConfirmCerrar = true;
    });
  }

  /** Resetear confirmacion de cerrar caja */
  resetConfirmCerrar() {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmCerrar = false;
    this.cajaACerrar = null;
    this.loadingCerrar = false;
  }

  // Cerra caja
  cerrarCaja(): void {
    if (!this.cajaACerrar) return;

    this.loadingCerrar = true;

    this.cajaService.cerrarCaja(this.cajaACerrar.idCaja).subscribe({
      next: (res) => {
        this.logger.debug(`🔄 [Estado] ${res.message}`);
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmCerrar();
          this.cargarMisCajas();
        } else {
          this.loadingCerrar = false;
          this.notify.warning(res?.message || 'No se pudo cerrar la caja');
          this.logger.warn('⚠️ No se pudo cerrar la caja');
        }
      },
      error: (err) => {
        this.logger.error('❌ Error inesperado al cerrar la caja', err);
        this.loadingCerrar = false;
        this.notify.error('Error inesperado al cerrar la caja');
      }
    });
  }

  // HELPERS
  normalizarEstado(estado: string): EstadoCaja {
    return estado.toUpperCase() as EstadoCaja;
  }

  trackByCaja(index: number, item: CajaView): string | number {
    return item.codCaja; // o item.idCaja si existe
  }
}
