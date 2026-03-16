import {
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
  OnInit,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';
import { PresentacionService } from '../../../../services/mantenedores/presentacion/presentacion.service';
import { Presentacion } from '../../../../models/presentacion';
import { ComboService } from '../../../../services/combos/combo.service';
import { UnidadVolumenCbo } from '../../../../models/dto/dropdowns/unidadVolumenCbo';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-presentacion-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './presentacion-form.component.html',
  styleUrls: ['./presentacion-form.component.scss'],
})
export class PresentacionFormComponent implements OnChanges, OnInit {
  @Input() presentacion: Presentacion | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  form: FormGroup = new FormGroup({
    descripcion: new FormControl('', Validators.required),
    volumen: new FormControl('', Validators.required),
    idUnidadVolumen: new FormControl('', Validators.required),
  });

  // Opciones de unidad de volumen
  unidadesVolumen: UnidadVolumenCbo[] = [];

  // Constructor
  constructor(
    private presentacionService: PresentacionService,
    private comboService: ComboService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.comboService.listarCboUnidadVolumen().subscribe({
      next: (data: UnidadVolumenCbo[]) => {
        this.unidadesVolumen = data;
      },
      error: (err) => {
        this.logger.error('Error al cargar unidades de volumen.');
      },
    });
  }

  /** Detectar cambios en las propiedades de entrada */
  ngOnChanges(): void {
    if (this.presentacion) {
      this.modo = 'editar';
      this.form.patchValue({
        descripcion: this.presentacion.descripcion,
        volumen: this.presentacion.volumen,
        idUnidadVolumen: this.presentacion.unidadVolumen.idUnidadVolumen,
      });
    } else {
      this.limpiarFormulario();
    }
  }

  /** Limpiar formulario */
  private limpiarFormulario() {
    this.form.reset({
      descripcion: '',
      volumen: 0,
      idUnidadVolumen: '',
    });
    this.modo = 'crear';
    this.presentacion = null;
  }

  /** Registrar presentación */
  guardarPresentacion() {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      this.notify.warning('Complete todos los campos requeridos.');
      this.logger.warn('⚠️ Formulario inválido', this.form.value);
      return;
    }

    const { descripcion, volumen, idUnidadVolumen } = this.form.value;
    const unidad = this.unidadesVolumen.find(
      (u) => u.idUnidadVolumen === +idUnidadVolumen,
    );

    // Datos a enviar al servidor
    const data: Presentacion = {
      descripcion,
      volumen,
      unidadVolumen: unidad
        ? { idUnidadVolumen: unidad.idUnidadVolumen, unidad: unidad.unidad }
        : { idUnidadVolumen },
    };

    // Registrar presentación
    if (this.modo === 'crear') {
      this.presentacionService.registrarPresentacion(data).subscribe({
        next: (res) => {
          this.logger.debug(`📥 [PresentacionFormComponent] ${res.message}`);

          if (res.success) {
            this.notify.success(res.message);
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          } else {
            this.notify.warning(res.message);
            this.logger.warn('⚠️ Error al registrar presentación');
          }
        },
        error: (err) => {
          this.notify.error(err.error?.message || 'Error inesperado');
          this.logger.error(err.error?.message || 'Error inesperado');
        },
      });
      // Actualizar presentación
    } else if (this.presentacion?.idPresentacion) {
      this.presentacionService
        .actualizarPresentacion(this.presentacion.idPresentacion, data)
        .subscribe({
          next: (res) => {
            this.logger.debug(`✏️ [PresentacionFormComponent] ${res.message}`);
            if (res.success) {
              this.notify.success(res.message);
              this.refresh.emit();
              this.close.emit();
            } else {
              this.notify.warning(res.message);
              this.logger.warn('⚠️ Error al actualizar presentación');
            }
          },
          error: (err) => {
            (this.notify.error(err.error?.message || 'Error inesperado'),
              this.logger.error(err.error?.message || 'Error inesperado'));
          },
        });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    this.logger.debug('Cancelando formulario de presentación...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
