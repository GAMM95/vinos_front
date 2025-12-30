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
import { soloDigitos } from '../../../../shared/utils/validators-utils/validators-utils';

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
    ubicacion: new FormControl('', Validators.required),
  });

  constructor(private proveedorService: ProveedorService) {}

  ngOnChanges(): void {
    if (this.proveedor) {
      this.modo = 'editar';
      this.form.patchValue({
        razonSocial: this.proveedor.razonSocial,
        ruc: this.proveedor.ruc,
        contacto: this.proveedor.contacto,
        ubicacion: this.proveedor.ubicacion,
      });
    } else {
      this.modo = 'crear';
      this.form.reset();
    }
  }

  guardarProveedor() {
    this.form.markAllAsTouched();

    const razonSocial = this.form.get('razonSocial')?.value?.trim();
    const ruc = this.form.get('ruc')?.value?.trim();
    const contacto = this.form.get('contacto')?.value?.trim();
    const ubicacion = this.form.get('ubicacion')?.value?.trim();

    // Si todos los campos están vacíos
    if (!razonSocial && !ruc && !contacto && !ubicacion) {
      alert('Por favor, complete todos los campos requeridos.');
      return;
    }

    const errores: string[] = [];

    // Validaciones individuales
    if (!razonSocial) errores.push('El campo "Razón Social" es obligatorio.');
    if (!ruc) {
      errores.push('El campo "RUC" es obligatorio.');
      // } else if (!/^[0-9]{11}$/.test(ruc)) {
      //   errores.push('El RUC debe contener 11 números válidos.');
    }
    if (!contacto) {
      errores.push('El campo "Teléfono" es obligatorio.');
      // } else if (!/^[0-9]{7,15}$/.test(contacto)) {
      //   errores.push('El teléfono debe contener solo números (7 a 15 dígitos).');
    }
    if (!ubicacion) errores.push('El campo "Dirección" es obligatorio.');

    if (errores.length > 0) {
      alert(errores.join('\n'));
      return;
    }

    const data = { razonSocial, ruc, contacto, ubicacion };

    if (this.modo === 'crear') {
      this.proveedorService.registrarProveedor(data).subscribe({
        next: (res) => {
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
    } else if (this.proveedor) {
      this.proveedorService
        .actualizarProveedor(this.proveedor.idProveedor!, data)
        .subscribe({
          next: (res) => {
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
}
