import {
  Component,
  Input,
  OnChanges,
  EventEmitter,
  Output,
} from '@angular/core';
import {
  ReactiveFormsModule,
  FormGroup,
  FormControl,
  Validators,
} from '@angular/forms';
import { FormModule, ButtonModule } from '@coreui/angular';
import { CategoriaService } from '../../../../services/mantenedores/categoria/categoria.service';
import { Categoria } from '../../../../models/categoria';
import { LoggerService } from '../../../../core/services/logger.service';
import { NotificationService } from '../../../../core/services/notification/notification.service';

@Component({
  selector: 'app-categoria-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './categoria-form.component.html',
  styleUrls: ['./categoria-form.component.scss'],
})
export class CategoriaFormComponent implements OnChanges {
  @Input() categoria: Categoria | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  // Formulario reactivo
  form: FormGroup = new FormGroup({
    nombre: new FormControl('', Validators.required),
    descripcion: new FormControl('', Validators.required),
  });

  /** Constructor */
  constructor(
    private categoriaService: CategoriaService,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {}

  /** Inicializar componente */
  ngOnChanges(): void {
    if (this.categoria) {
      this.modo = 'editar';
      this.form.patchValue({
        nombre: this.categoria.nombreCategoria,
        descripcion: this.categoria.descripcionCategoria,
      });
    } else {
      this.limpiarFormulario();
    }
  }

  /** Limpiar formulario */
  private limpiarFormulario() {
    this.form.reset({
      nombre: '',
      descripcion: '',
    });
    this.modo = 'crear';
    this.categoria = null;
  }

  /** Guardar categoria */
  guardarCategoria() {
    // Mensaje de error usando validators
    this.form.markAllAsTouched();

    const nombre = this.form.get('nombre')?.value?.trim();
    const descripcion = this.form.get('descripcion')?.value?.trim();

    // Validacion de campos vacios
    if (!nombre && !descripcion) {
      this.notify.warning('Por favor, complete todos los campos requeridos.');
      return;
    }

    const errores: string[] = [];
    if (!nombre) errores.push('El campo "Nombre" es obligatorio.');
    if (!descripcion) errores.push('El campo "Descripción" es obligatorio.');

    if (errores.length > 0) {
      this.notify.warning(errores.join('\n'));
      return;
    }

    /** Datos a enviar al servidor */
    const data = { nombre, descripcion };
    this.logger.debug('Datos a enviar:', data);

    // Registrar categoria
    if (this.modo === 'crear') {
      this.categoriaService.registrarCategoria(data).subscribe({
        next: (res) => {
          this.logger.debug(`📥 [CategoriaFormComponent] ${res.message}`);
          if (res.success) {
            this.notify.success(res.message);
            this.logger.info('✅ Categoria registrada correctamente');
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al registrar categoria', err);
          this.notify.error(err.error?.message || 'Error inesperado');
        },
      });

      // Actualizar categoria
    } else if (this.categoria) {
      this.categoriaService
        .actualizarCategoria(this.categoria.idCategoria!, data)
        .subscribe({
          next: (res) => {
            this.logger.debug(`✏️ [CategoriaFormComponent] ${res.message}`);

            if (res.success) {
              this.notify.success(res.message);
              this.refresh.emit();
              this.close.emit();
            } else {
              this.notify.warning(res.message);
              this.logger.warn('⚠️ Error al actualizar categoria');
            }
          },
          error: (err) => {
            this.logger.error('❌ Error al actualizar categoria', err);
            this.notify.error(err.error?.message || 'Error inesperado');
          },
        });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    this.logger.debug('Cancelando formulario de categoría...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
