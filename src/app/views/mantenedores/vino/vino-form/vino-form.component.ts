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
import { CommonModule } from '@angular/common';
import { Vino } from '../../../../models/vino';
import { VinoService } from '../../../../services/mantenedores/vino/vino.service';
import { CategoriaCbo } from '../../../../models/dropdowns/categoriaCbo';
import { ComboService } from '../../../../services/combos/combo.service';

@Component({
  selector: 'app-vino-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    FormModule,
    ButtonModule,
    CommonModule,
    FormSelectDirective,
  ],
  templateUrl: './vino-form.component.html',
  styleUrl: './vino-form.component.scss',
})
export class VinoFormComponent implements OnChanges, OnInit {
  @Input() vino: Vino | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  form: FormGroup = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    descripcion: new FormControl(''),
    idCategoria: new FormControl('', [Validators.required]),
  });

  categorias: CategoriaCbo[] = [];

  constructor(
    private vinoService: VinoService,
    private comboService: ComboService
  ) {}

  /** Inicializar componente */
  ngOnInit(): void {
    this.comboService.listarCboCategoria().subscribe({
      next: (data: CategoriaCbo[]) => {
        this.categorias = data;
      },
      error: (err) => {
        alert('Error al cargar categorias.');
        console.error(err);
      },
    });
  }

  /** Detectar cambios en las propiedades de entrada */
  ngOnChanges(): void {
    if (this.vino) {
      this.modo = 'editar';
      this.form.patchValue({
        nombre: this.vino.nombre,
        descripcion: this.vino.descripcion,
        idCategoria: this.vino.categoria.idCategoria,
      });
    } else {
      this.inicializarFormulario();
    }
  }

  /** Inicializar formulario */
  private inicializarFormulario() {
    this.modo = 'crear';
    this.form.reset({
      nombre: '',
      descripcion: '',
      idCategoria: '',
    });
  }

  /** Registrar vino */
  guardarVino() {
    this.form.markAllAsTouched();
    console.log('FORM:', this.form.value, typeof this.form.value.idCategoria);

    if (this.form.invalid) {
      alert('Complete todos los campos.');
      return;
    }

    const { nombre, descripcion, idCategoria } = this.form.value;
    const cat = this.categorias.find((c) => c.idCategoria === +idCategoria);
    const data: Vino = {
      nombre: nombre!.trim(),
      descripcion,
      categoria: cat
        ? { idCategoria: cat.idCategoria, nombreCategoria: cat.nombreCategoria }
        : { idCategoria },
    };

    if (this.modo === 'crear') {
      this.vinoService.registrarVino(data).subscribe({
        next: (res) => {
          alert(res.message);
          if (res.success) {
            this.refresh.emit();
            this.close.emit();

            // Resetear formulario manualmente
            this.form.reset();
            this.modo = 'crear';
          }
        },
        error: (err) => alert(err.error?.message || 'Error inesperado'),
      });
      // Actualizar vino
    } else if (this.vino?.idVino) {
      this.vinoService.actualizarVino(this.vino.idVino, data).subscribe({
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
