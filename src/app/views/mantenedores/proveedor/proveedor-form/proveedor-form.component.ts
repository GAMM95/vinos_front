import { CommonModule } from '@angular/common';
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
import {
  FormModule,
  ButtonModule,
} from '@coreui/angular';
import { ProveedorService } from '../../../../services/mantenedores/proveedor/proveedor.service';
import { Proveedor } from '../../../../models/proveedor';
import { OrigenVino } from '../../../../models/enum/origenVino';
import { soloDigitos } from '../../../../shared/utils/validators-utils/validators-utils';

@Component({
  selector: 'app-proveedor-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormModule,
    ButtonModule,
  ],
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
  constructor(private proveedorService: ProveedorService) {}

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
      alert('Por favor, complete todos los campos requeridos.');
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
      alert(errores.join('\n'));
      return;
    }

    // Datos a enviar al servidor
    const data = { razonSocial, ruc, contacto, origen, ubicacion };
    console.log('Datos a enviar:', data);

    // Registrar proveedor
    if (this.modo === 'crear') {
      this.proveedorService.registrarProveedor(data).subscribe({
        next: (res) => {
          console.log(`📥 [ProveedorFormComponent] ${res.message}`);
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

      // Actualizar proveedor
    } else if (this.proveedor) {
      this.proveedorService
        .actualizarProveedor(this.proveedor.idProveedor!, data)
        .subscribe({
          next: (res) => {
            console.log(`✏️ [ProveedorFormComponent] ${res.message}`);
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
    this.limpiarFormulario();
    this.close.emit();
  }
}
