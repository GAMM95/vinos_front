import {
  Component,
  EventEmitter,
  Output,
  OnInit,
  Input,
  OnChanges,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { IconDirective } from '@coreui/icons-angular';

import { ComboService } from '../../../../services/combos/combo.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { LoggerService } from '../../../../core/services/logger.service';

import { SucursalCbo } from '../../../../models/dto/dropdowns/sucursalCbo';
import { AlmacenView } from '../../../../models/dto/views/almacenView';

@Component({
  selector: 'app-form-distribucion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IconDirective],
  templateUrl: './form-distribucion.component.html',
  styleUrl: './form-distribucion.component.scss',
})
export class FormDistribucionComponent implements OnInit, OnChanges {

  /** Inputs / Outputs */
  @Input() producto!: AlmacenView | null;
  @Output() enviarDistribucion = new EventEmitter<any>();
  @Output() close = new EventEmitter<void>();

  /** Data */
  sucursales: SucursalCbo[] = [];
  stockDisponible = 0;
  stockRestante = 0;

  /** Formulario */
  form!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private comboService: ComboService,
    private notify: NotificationService,
    private logger: LoggerService
  ) { }

  /** Ciclo de vida */
  ngOnInit(): void {
    this.inicializarFormulario();
    this.cargarSucursales();
    this.escucharCantidad();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['producto'] && this.producto) {
      this.inicializarStock();
    }
  }


  /** Inicializar formulario */
  private inicializarFormulario(): void {
    this.form = this.fb.group({
      idSucursal: [null, Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      observacion: ['']
    });
  }

  /** Inicializar stock */
  private inicializarStock(): void {
    this.stockDisponible = this.producto!.totalUnidades;
    this.stockRestante = this.stockDisponible;

    const cantidadCtrl = this.form.controls['cantidad'];

    cantidadCtrl.setValidators([
      Validators.required,
      Validators.min(1),
      Validators.max(this.stockDisponible)
    ]);

    cantidadCtrl.setValue(1);
    cantidadCtrl.updateValueAndValidity();
  }

  /** Listeners */
  private escucharCantidad(): void {
    this.form.controls['cantidad'].valueChanges.subscribe(value => {
      const cantidad = value ?? 0;
      this.stockRestante = this.stockDisponible - cantidad;
    });
  }

  /** Cargar sucursales */
  private cargarSucursales(): void {
    this.comboService.listarCboSucursal().subscribe({
      next: data => this.sucursales = data,
      error: err => {
        this.logger.error('Error al cargar sucursales', err);
        this.notify.error('Error al cargar sucursales');
      }
    });
  }

  /** Metodo de incremento */
  incrementar(): void {
    const cantidad = this.form.controls['cantidad'].value ?? 0;
    if (cantidad >= this.stockDisponible) return;
    this.form.controls['cantidad'].setValue(cantidad + 1);
  }

  /** Metodo de decremento */
  decrementar(): void {
    const cantidad = this.form.controls['cantidad'].value ?? 1;
    if (cantidad > 1) {
      this.form.controls['cantidad'].setValue(cantidad - 1);
    }
  }

  /** Cerrar modal */
  cerrarModalDistribucion(): void {
    this.logger.debug('🔎 Cerrando modal de distribución');
    this.close.emit();
  }

  /** Registrar distribución */
  registrarDistribucion(): void {
    if (this.form.invalid || !this.producto) {
      this.notify.warning('Completa los campos obligatorios');
      return;
    }

    const payload = {
      almacen: {
        idAlmacen: this.producto.idAlmacen
      },
      sucursal: {
        idSucursal: this.form.value.idSucursal
      },
      cantidad: this.form.value.cantidad,
      observacion: this.form.value.observacion
    };

    this.logger.debug('📦 Distribución a enviar', payload);
    this.enviarDistribucion.emit(payload);
  }

  /** Validar campos */
  get cantidadCtrl() {
    return this.form.controls['cantidad'];
  }
}