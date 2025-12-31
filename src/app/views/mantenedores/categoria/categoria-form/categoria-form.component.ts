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
  constructor(private categoriaService: CategoriaService) {}

  /** Inicializar componente */
  ngOnChanges(): void {
    if (this.categoria) {
      this.modo = 'editar';
      this.form.patchValue({
        nombre: this.categoria.nombre,
        descripcion: this.categoria.descripcion,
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
      alert('Por favor, complete todos los campos requeridos.');
      return;
    }

    const errores: string[] = [];
    if (!nombre) errores.push('El campo "Nombre" es obligatorio.');
    if (!descripcion) errores.push('El campo "Descripción" es obligatorio.');

    if (errores.length > 0) {
      alert(errores.join('\n'));
      return;
    }

    /** Datos a enviar al servidor */
    const data = { nombre, descripcion };
    console.log('Datos a enviar:', data);

    // Registrar categoria
    if (this.modo === 'crear') {
      this.categoriaService.registrarCategoria(data).subscribe({
        next: (res) => {
          console.log(`📥 [CategoriaFormComponent] ${res.message}`);
          alert(res.message);

          if (res.success) {
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          }
        },
        error: (err) => {
          alert(err.error?.message || 'Error inesperado');
        },
      });

      // Actualizar categoria
    } else if (this.categoria) {
      this.categoriaService
        .actualizarCategoria(this.categoria.idCategoria!, data)
        .subscribe({
          next: (res) => {
            console.log(`✏️ [CategoriaFormComponent] ${res.message}`);
            alert(res.message);

            if (res.success) {
              this.refresh.emit();
              this.close.emit();
            }
          },
          error: (err) => {
            alert(err.error?.message || 'Error inesperado');
          },
        });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    console.log('Cancelando formulario de categoría...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
