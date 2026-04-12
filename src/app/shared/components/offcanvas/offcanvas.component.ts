import { Component, inject, OnInit } from '@angular/core';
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
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';

import { BehaviorSubject, Observable, of } from 'rxjs';
import { catchError, finalize, map, switchMap } from 'rxjs/operators';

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

  // Seguridad / roles
  isAdmin = false;

  // Datos
  sucursales: SucursalCbo[] = [];

  // Streams
  cajaView$!: Observable<CajaView[]>;
  codigoCaja$!: Observable<string>;
  tieneCajaAbierta$!: Observable<boolean>;

  private refreshTrigger$ = new BehaviorSubject<void>(undefined);
  private refreshCodigoCaja$ = new BehaviorSubject<void>(undefined);

  private webSocketService = inject(WebsocketService);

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

  ngOnInit(): void {
    this.validarRol();
    this.inicializarFormulario();
    this.initStreams();

    // 🔥 carga inicial
    this.refreshTrigger$.next();

    if (this.isAdmin) {
      this.cargarSucursales();
    }
  }

  private initStreams(): void {

    // Caja actual
    this.cajaView$ = this.refreshTrigger$.pipe(
      switchMap(() => this.cajaService.obtenerMiUltimaCajaAbierta()),
      map(caja => caja ? [this.normalizarCaja(caja)] : []),
      catchError(() => {
        this.errorMessage = 'Error al cargar la caja';
        return of([]);
      })
    );

    // Código caja
    this.codigoCaja$ = this.refreshCodigoCaja$.pipe(
      switchMap(() => this.cajaService.obtenerSiguienteCodigoCaja()),
      map(res => (res?.success && res.data?.codCaja) ? res.data.codCaja : '—'),
      catchError(() => of('—'))
    );

    // Estado caja abierta (para botón)
    this.tieneCajaAbierta$ = this.cajaView$.pipe(
      map(cajas => cajas.length > 0)
    );
  }

  /** Cargar sucursales */
  cargarSucursales(): void {
    this.comboService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('❌ Error al cargar sucursales', err);
        this.notify.error('No se pudieron cargar las sucursales');
      }
    });
  }

  /** Formulario */
  private inicializarFormulario(): void {
    const group: any = {
      montoInicial: [null, [Validators.required, Validators.min(0)]]
    };

    if (this.isAdmin) {
      group.idSucursal = [null, Validators.required];
    }

    this.formCaja = this.fb.group(group);
  }

  /** Rol */
  private validarRol(): void {
    this.isAdmin = this.loginService.esAdministrador();
    this.logger.info(`🔐 Usuario administrador: ${this.isAdmin}`);
  }

  /** Abrir caja */
  abrirCaja(): void {

    this.formCaja.markAllAsTouched();
    if (this.formCaja.invalid) return;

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
      switchMap(res => {
        if (res.success) {
          this.notify.success(res.message);
          this.formCaja.reset();
          this.refreshCodigoCaja$.next();

          // 🔥 refrescar caja
          this.refreshTrigger$.next();
        } else {
          this.notify.warning(res.message);
        }
        return of(res);
      }),
      finalize(() => this.loading$.next(false))
    ).subscribe();
  }

  /** Confirm cerrar */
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

  /** Cerrar caja */
  cerrarCaja(): void {

    if (!this.cajaACerrar) return;

    this.loadingCerrar = true;

    this.cajaService.cerrarCaja(this.cajaACerrar.idCaja).pipe(
      switchMap(res => {
        if (res.success) {
          this.notify.success(res.message);
          this.resetConfirmCerrar();
          this.refreshCodigoCaja$.next();

          // 🔥 refrescar caja
          this.refreshTrigger$.next();
        } else {
          this.notify.warning(res.message);
        }
        return of(res);
      }),
      finalize(() => this.loadingCerrar = false)
    ).subscribe();
  }

  /** Helpers */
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