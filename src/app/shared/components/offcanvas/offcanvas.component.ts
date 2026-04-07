import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ButtonCloseDirective,
  ButtonDirective,
  OffcanvasBodyComponent,
  OffcanvasHeaderComponent,
  OffcanvasTitleDirective,
  OffcanvasComponent as COffcanvasComponent,
  OffcanvasToggleDirective,
  CardBodyComponent,
  CardModule
} from '@coreui/angular';
import { LoadingSpinnerComponent } from '../loading-spinner/loading-spinner.component';
import { SucursalCbo } from '../../../models/dto/dropdowns/sucursalCbo';
import { CajaView } from '../../../models/dto/views/cajaView';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CajaService } from '../../../services/caja/caja.service';
import { ComboService } from '../../../services/combos/combo.service';
import { LoginService } from '../../../auth/services/login/login.service';
import { LoggerService } from '../../../core/services/logger.service';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { ESTADO_CAJA_BADGE_CLASS, ESTADO_CAJA_LABEL, EstadoCaja } from '../../../models/enum/estadoCaja';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component';
import { IconDirective } from '@coreui/icons-angular';

import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, map, switchMap, tap } from 'rxjs/operators';

@Component({
  selector: 'app-offcanvas',
  standalone: true,
  imports: [
    CommonModule,
    ButtonCloseDirective,
    ButtonDirective,
    OffcanvasBodyComponent,
    OffcanvasHeaderComponent,
    OffcanvasTitleDirective,
    OffcanvasToggleDirective,
    COffcanvasComponent,
    ConfirmDialogComponent,
    LoadingSpinnerComponent,
    ReactiveFormsModule,
    CardBodyComponent,
    IconDirective,
    CardModule
  ],
  templateUrl: './offcanvas.component.html',
  styleUrl: './offcanvas.component.scss',
})
export class OffcanvasComponent implements OnInit {

  // UI state
  loading$ = new BehaviorSubject<boolean>(false);
  errorMessage: string | null = null;
  totalRegistros = 0;

  // Seguridad / roles
  isAdmin = false;

  // Datos reactivos
  sucursales: SucursalCbo[] = [];

  cajaView$!: Observable<CajaView[]>;
  codigoCaja$!: Observable<string>;
private refreshCodigoCaja$ = new BehaviorSubject<void>(undefined);

  // Formulario
  formCaja!: FormGroup;

  estadoBadgeClass = ESTADO_CAJA_BADGE_CLASS;
  EstadoCajaLabel = ESTADO_CAJA_LABEL;

  // Confirm dialog
  mostrarConfirmCerrar = false;
  cajaACerrar: CajaView | null = null;
  loadingCerrar = false;

  constructor(
    private fb: FormBuilder,
    private cajaService: CajaService,
    private comboService: ComboService,
    private loginService: LoginService,
    private logger: LoggerService,
    private notify: NotificationService
  ) { }

  // CICLO DE VIDA
  ngOnInit(): void {
    this.validarRol();
    this.inicializarFormulario();

    this.codigoCaja$ = this.refreshCodigoCaja$.pipe(
      switchMap(() =>
        this.cajaService.obtenerSiguienteCodigoCaja()
      ),
      map(res => (res?.success && res.data?.codCaja) ? res.data.codCaja : '—'),
      catchError(err => {
        this.logger.error('❌ Error al obtener código de caja', err);
        return of('—');
      })
    );

    this.cajaView$ = this.cajaService.obtenerMiUltimaCajaAbierta().pipe(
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
    );

    if (this.isAdmin) {
      this.cargarSucursales();
    }
  }

  /** Cargar combo de sucursales */
  cargarSucursales(): void {
    this.comboService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('❌ Error al cargar sucursales', err);
        this.notify.error('No se pudieron cargar las sucursales');
      }
    });
  }

  // Formulario
  private inicializarFormulario(): void {
    const group: any = {
      montoInicial: [null, [Validators.required, Validators.min(0)]]
    };

    if (this.isAdmin) {
      group.idSucursal = [null, Validators.required];
    }

    this.formCaja = this.fb.group(group);
  }

  // Validar rol
  private validarRol(): void {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  /* Abrir caja */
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

    this.loading$.next(true);

    this.cajaService.abrirCaja(payload).pipe(
      tap(res => {
        if (res.success) {
          this.notify.success(res.message);
          this.formCaja.reset();
          this.refreshCodigoCaja$.next();
        } else {
          this.notify.warning(res.message);
          this.logger.warn('⚠️ No se pudo abrir la caja');
        }
      }),
      switchMap(() => this.cajaService.obtenerMiUltimaCajaAbierta()),
      map(caja => caja ? [this.normalizarCaja(caja)] : []),
      catchError(err => {
        this.logger.error('❌ Error al abrir caja', err);
        this.notify.error(err.error?.message ?? 'No se pudo abrir la caja');
        return of([]);
      }),
      finalize(() => this.loading$.next(false))
    ).subscribe(caja => {
      this.cajaView$ = of(caja);
    });
  }

  /** Mostrar dialogo de confirmación para cerrar caja */
  mostrarConfirmacionCerrar(caja: CajaView) {
    this.logger.debug('🧨 Solicitud de cerrar:', caja.idCaja, caja.codCaja);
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

  // Cerrar caja
  cerrarCaja(): void {
    if (!this.cajaACerrar) return;

    this.loadingCerrar = true;

    this.cajaService.cerrarCaja(this.cajaACerrar.idCaja).pipe(
      tap(res => {
        if (res?.success) {
          this.notify.success(res.message);
          this.resetConfirmCerrar();
          this.refreshCodigoCaja$.next();
        } else {
          this.notify.warning(res?.message || 'No se pudo cerrar la caja');
          this.logger.warn('⚠️ No se pudo cerrar la caja');
        }
      }),
      switchMap(() => this.cajaService.obtenerMiUltimaCajaAbierta()),
      map(caja => caja ? [this.normalizarCaja(caja)] : []),
      catchError(err => {
        this.logger.error('❌ Error inesperado al cerrar la caja', err);
        this.notify.error('Error inesperado al cerrar la caja');
        return of([]);
      })
    ).subscribe(caja => {
      this.loadingCerrar = false;
      this.cajaView$ = of(caja);
    });
  }

  /* Helpers */
  private normalizarEstado(estado: string): EstadoCaja {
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