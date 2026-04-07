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
import { SucursalCbo } from '../../../models/dto/dropdowns/sucursalCbo';
import { CajaView } from '../../../models/dto/views/cajaView';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import {
  ESTADO_CAJA_BADGE_CLASS,
  ESTADO_CAJA_LABEL,
  EstadoCaja
} from '../../../models/enum/estadoCaja';
import { MovimientosView } from '../../../models/dto/views/movimientosView';
// import { MovimientosService } from '../../../services/movimientos/movimientos.service';

import { BehaviorSubject, Observable, of } from 'rxjs';
import { switchMap, map, catchError, tap, finalize, shareReplay } from 'rxjs/operators';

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

  // 🔁 Trigger global reactivo
  private refresh$ = new BehaviorSubject<void>(undefined);

  // UI state
  modalVisible = false;
  loading = false;
  loadingCerrar = false;
  loadingMovimientos = false;
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Seguridad / roles
  isAdmin = false;

  // Datos estáticos
  sucursales: SucursalCbo[] = [];

  // ✅ Streams reactivos
  cajaView$!: Observable<CajaView[]>;
  codigoCaja$!: Observable<string>;

  // Otros estados UI
  detalleMovimientos: MovimientosView[] = [];
  cajaMovimiento: CajaView | null = null;

  mostrarConfirmCerrar = false;
  cajaACerrar: CajaView | null = null;

  modalMovimientosView = false;

  // Formulario
  formCaja!: FormGroup;

  // ViewChild
  @ViewChild(DetalleMovimientosComponent) modalDetalleMovimientos!: DetalleMovimientosComponent;

  // Enums
  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  constructor(
    private fb: FormBuilder,
    private cajaService: CajaService,
    private combosService: ComboService,
    private loginService: LoginService,
    private logger: LoggerService,
    private notify: NotificationService
  ) { }

  ngOnInit(): void {
    this.validarRol();
    this.inicializarFormulario();

    // ✅ Stream de caja abierta
    this.cajaView$ = this.refresh$.pipe(
      switchMap(() =>
        this.cajaService.obtenerMiUltimaCajaAbierta().pipe(
          map(caja => {
            if (caja) {
              const normalizada = this.normalizarCaja(caja);
              this.totalRegistros = 1;
              return [normalizada];
            }
            this.totalRegistros = 0;
            return [];
          }),
          catchError(() => {
            this.errorMessage = 'Error al cargar la última caja abierta';
            return of([]);
          })
        )
      ),
      shareReplay(1)
    );

    // ✅ Stream de código de caja
    this.codigoCaja$ = this.refresh$.pipe(
      switchMap(() =>
        this.cajaService.obtenerSiguienteCodigoCaja().pipe(
          map(res => (res.success && res.data?.codCaja) ? res.data.codCaja : '—'),
          catchError(err => {
            this.logger.error('❌ Error al obtener código de caja', err);
            return of('—');
          })
        )
      ),
      shareReplay(1)
    );

    if (this.isAdmin) {
      this.cargarSucursales();
    }
  }

  // FORM
  private inicializarFormulario(): void {
    const group: any = {
      montoInicial: [null, [Validators.required, Validators.min(0)]]
    };

    if (this.isAdmin) {
      group.idSucursal = [null, Validators.required];
    }

    this.formCaja = this.fb.group(group);
  }

  // SEGURIDAD
  private validarRol(): void {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  // SUCURSALES
  cargarSucursales(): void {
    this.combosService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('❌ Error al cargar sucursales', err);
        this.notify.error('No se pudieron cargar las sucursales');
      }
    });
  }

  // 🔁 refresh central
  private refresh(): void {
    this.refresh$.next();
  }

  // ABRIR CAJA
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

    this.loading = true;

    this.cajaService.abrirCaja(payload).pipe(
      tap(res => {
        if (res.success) {
          this.notify.success(res.message);
          this.formCaja.reset();
        } else {
          this.notify.warning(res.message);
          this.logger.warn('⚠️ No se pudo abrir la caja');
        }
      }),
      finalize(() => this.loading = false)
    ).subscribe(() => {
      this.refresh(); // 🔥 recarga reactiva total
    });
  }

  // CERRAR CAJA
  mostrarConfirmacionCerrar(caja: CajaView) {
    this.resetConfirmCerrar();
    setTimeout(() => {
      this.cajaACerrar = caja;
      this.mostrarConfirmCerrar = true;
    });
  }

  resetConfirmCerrar() {
    this.mostrarConfirmCerrar = false;
    this.cajaACerrar = null;
    this.loadingCerrar = false;
  }

  cerrarCaja(): void {
    if (!this.cajaACerrar) return;

    this.loadingCerrar = true;

    this.cajaService.cerrarCaja(this.cajaACerrar.idCaja).pipe(
      tap(res => {
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmCerrar();
        } else {
          this.notify.warning(res?.message || 'No se pudo cerrar la caja');
        }
      }),
      finalize(() => this.loadingCerrar = false)
    ).subscribe(() => {
      this.refresh(); // 🔥 recarga reactiva total
    });
  }

  // MODAL MOVIMIENTOS
  visualizarMovimientos(caja: CajaView): void {
    this.logger.debug(`🔎 Detalle movimientos de caja ${caja.codCaja}`);
    this.cajaMovimiento = caja;
    this.modalMovimientosView = true;
  }

  cerrarModalMovimientos() {
    this.modalMovimientosView = false;
  }

  // HELPERS
  normalizarEstado(estado: string): EstadoCaja {
    return estado.toUpperCase() as EstadoCaja;
  }

  private normalizarCaja(caja: CajaView): CajaView {
    return {
      ...caja,
      estado: this.normalizarEstado(caja.estado as unknown as string)
    };
  }

  trackByCaja(index: number, item: CajaView): string | number {
    return item.codCaja;
  }
}