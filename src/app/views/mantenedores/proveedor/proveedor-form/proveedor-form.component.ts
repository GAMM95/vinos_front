import {
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';
import { ProveedorService } from '../../../../services/mantenedores/proveedor/proveedor.service';
import { Proveedor } from '../../../../models/proveedor';
import { OrigenVino } from '../../../../models/enum/origenVino';
import { soloDigitos } from '../../../../shared/utils/validators/solo-digitos.validator';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-proveedor-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './proveedor-form.component.html',
  styleUrls: ['./proveedor-form.component.scss'],
})
export class ProveedorFormComponent implements OnChanges {
  @Input() proveedor: Proveedor | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  // Opciones del combo de origen de vino
  ORIGEN_VINO_OPTIONS = [
    { label: 'Cascas', value: OrigenVino.CASCAS },
    { label: 'Ica', value: OrigenVino.ICA },
  ];

  // Formulario reactivo
  form: FormGroup = new FormGroup({
    razonSocial: new FormControl('', Validators.required),
    ruc: new FormControl('', [
      Validators.required,
      soloDigitos,
      Validators.minLength(11),
      Validators.maxLength(11),
    ]),
    contacto: new FormControl('', [
      Validators.required,
      soloDigitos,
      Validators.minLength(7),
      Validators.maxLength(15),
    ]),
    origen: new FormControl('', Validators.required),
    ubicacion: new FormControl('', Validators.required),
  });

  // Constructor
  constructor(
    private proveedorService: ProveedorService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Inicializar componente */
  ngOnChanges(): void {
    if (this.proveedor) {
      this.modo = 'editar';
      let origen: OrigenVino | null = null;

      // Normalizar el valor que llega del backend
      switch ((this.proveedor.origen || '').toUpperCase()) {
        case OrigenVino.CASCAS:
          origen = OrigenVino.CASCAS;
          break;
        case OrigenVino.ICA:
          origen = OrigenVino.ICA;
          break;
      }

      this.form.patchValue({
        razonSocial: this.proveedor.razonSocial,
        ruc: this.proveedor.ruc,
        contacto: this.proveedor.contacto,
        origen: origen,
        ubicacion: this.proveedor.ubicacion,
      });
    } else {
      this.limpiarFormulario();
    }
  }

  /** Limpiar formulario */
  private limpiarFormulario() {
    this.form.reset({
      razonSocial: '',
      ruc: '',
      contacto: '',
      origen: null,
      ubicacion: '',
    });
    this.modo = 'crear';
    this.proveedor = null;
  }

  /** Guardar proveedor */
  guardarProveedor() {
    this.form.markAllAsTouched(); // Marcar todos los campos como validados

    const razonSocial = this.form.get('razonSocial')?.value?.trim();
    const ruc = this.form.get('ruc')?.value?.trim();
    const contacto = this.form.get('contacto')?.value?.trim();
    const origen = this.form.get('origen')?.value;
    const ubicacion = this.form.get('ubicacion')?.value?.trim();

    // Si todos los campos están vacíos
    if (!razonSocial && !ruc && !contacto && !origen && !ubicacion) {
      this.notify.warning(
        'Por favor, complete todos los campos requeridos',
        'Validación',
      );
      return;
    }

    const errores: string[] = []; // Lista de errores

    // Validaciones individuales
    if (!razonSocial) errores.push('El campo "Razón Social" es obligatorio.');
    if (!ruc) errores.push('El campo "RUC" es obligatorio.');
    if (!contacto) errores.push('El campo "Teléfono" es obligatorio.');
    if (!origen) errores.push('El campo "Origen" es obligatorio.');
    if (!ubicacion) errores.push('El campo "Dirección" es obligatorio.');
    if (errores.length > 0) {
      this.notify.warning(errores.join('\n'), 'Validación');
      return;
    }

    // Datos a enviar al servidor
    const data = { razonSocial, ruc, contacto, origen, ubicacion };
    this.logger.debug('Datos a enviar:', data);

    // Registrar proveedor
    if (this.modo === 'crear') {
      this.proveedorService.registrarProveedor(data).subscribe({
        next: (res) => {
          this.logger.debug(`📥 [ProveedorFormComponent] ${res.message}`);
          if (res.success) {
            this.notify.success(res.message);
            this.logger.info('✅ Proveedor registrado correctamente');
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          } else {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al registrar proveedor');
          }
        },
        error: (err) => {
          this.notify.error(
            err.error?.message ||
              'Ocurrió un error inesperado al registrar el proveedor',
          );
        },
      });

      // Actualizar proveedor
    } else if (this.proveedor) {
      this.proveedorService
        .actualizarProveedor(this.proveedor.idProveedor!, data)
        .subscribe({
          next: (res) => {
            this.logger.debug(`✏️ [ProveedorFormComponent] ${res.message}`);

            if (res.success) {
              this.notify.success(res.message);
              this.logger.info('✅ Proveedor actualizado correctamente');
              this.refresh.emit();
              this.close.emit();
            } else {
              this.notify.warning(res.message);
              this.logger.warn('⚠️ No se pudo actualizar el proveedor');
            }
          },
          error: (err) => {
            this.notify.error(
              err.error?.message ||
                'Ocurrió un error inesperado al actualizar el proveedor',
            );
            this.logger.error('❌ Error al actualizar proveedor', err);
          },
        });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    this.logger.debug('Cancelando formulario de proveedor...');
    this.limpiarFormulario();
    this.close.emit();
  }
}
