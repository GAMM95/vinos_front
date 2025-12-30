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
import { FormModule, ButtonModule, FormSelectDirective } from '@coreui/angular';
import { PresentacionService } from '../../../../services/mantenedores/presentacion/presentacion.service';
import { Presentacion } from '../../../../models/presentacion';
import { ComboService } from '../../../../services/combos/combo.service';
import { UnidadVolumenCbo } from '../../../../models/dropdowns/unidadVolumenCbo';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-presentacion-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormModule,
    ButtonModule,
    CommonModule,
    FormSelectDirective,
  ],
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

  unidadesVolumen: UnidadVolumenCbo[] = [];

  constructor(
    private presentacionService: PresentacionService,
    private comboService: ComboService
  ) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.comboService.listarCboUnidadVolumen().subscribe({
      next: (data: UnidadVolumenCbo[]) => {
        this.unidadesVolumen = data;
      },
      error: (err) => {
        alert('Error al cargar unidades de volumen.');
        console.error(err);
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
      this.inicializarFormulario();
    }
  }

  /** Inicializar formulario */
  private inicializarFormulario() {
    this.modo = 'crear';
    this.form.reset({
      descripcion: '',
      volumen: 0,
      idUnidadVolumen: '',
    });
  }

  /** Registrar presentación */
  guardarPresentacion() {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      alert('Complete todos los campos.');
      return;
    }

    const { descripcion, volumen, idUnidadVolumen } = this.form.value;
    const unidad = this.unidadesVolumen.find(
      (u) => u.idUnidadVolumen === +idUnidadVolumen
    );
    const data: Presentacion = {
      descripcion,
      volumen,
      unidadVolumen: unidad
        ? { idUnidadVolumen: unidad.idUnidadVolumen, unidad: unidad.unidad }
        : { idUnidadVolumen },
    };

    if (this.modo === 'crear') {
      this.presentacionService.registrarPresentacion(data).subscribe({
        next: (res) => {
          alert(res.message);
          if (res.success) {
            this.refresh.emit();
            this.close.emit();

            // 🔹 Resetear formulario manualmente
            this.form.reset();
            this.modo = 'crear';
          }
        },
        error: (err) => alert(err.error?.message || 'Error inesperado'),
      });
    } else if (this.presentacion?.idPresentacion) {
      this.presentacionService
        .actualizarPresentacion(this.presentacion.idPresentacion, data)
        .subscribe({
          next: (res) => {
            alert(res.message);
            if (res.success) {
              this.refresh.emit();
              this.close.emit();
            }
          },
          error: (err) => alert(err.error?.message || 'Error inesperado'),
        });
    }
  }
}
