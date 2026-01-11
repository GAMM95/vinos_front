import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnInit,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { FormModule, ButtonModule } from '@coreui/angular';
import { Sucursal, EstadoSucursal } from '../../../../models/sucursal';
import { SucursalService } from '../../../../services/mantenedores/sucursal/sucursal.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-sucursal-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormModule, ButtonModule],
  templateUrl: './sucursal-form.component.html',
  styleUrl: './sucursal-form.component.scss',
})
export class SucursalFormComponent implements OnInit, OnChanges {
  @Input() sucursal: Sucursal | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  modo: 'crear' | 'editar' = 'crear';

  /** Formulario de sucursal */
  form: FormGroup = new FormGroup({
    nombre: new FormControl('', [Validators.required]),
    ubicacion: new FormControl('', [Validators.required]),
    latitud: new FormControl(''),
    longitud: new FormControl(''),
    estado: new FormControl({ value: '', disabled: true }),
  });

  // Mapa dinámico
  mapaUrl: SafeResourceUrl = '';

  // Constructor
  constructor(
    private sucursalService: SucursalService,
    private logger: LoggerService,
    private sanitizer: DomSanitizer
  ) {}

  // Inicializar componente
  ngOnInit(): void {
    this.limpiarFormulario();
    this.listenToCoordinates();
  }

  /** Detectar cambios en las propiedades de entrada */
  ngOnChanges(): void {
    if (this.sucursal) {
      this.modo = 'editar';
      this.form.patchValue({
        nombre: this.sucursal.nombre,
        ubicacion: this.sucursal.ubicacion,
        latitud: this.sucursal.latitud,
        longitud: this.sucursal.longitud,
        estado: this.sucursal.estado,
      });
      this.updateMapFromForm();
    } else {
      this.limpiarFormulario();
    }
  }

  /** Mapas dinámicos */
  private listenToCoordinates(): void {
    this.form
      .get('latitud')
      ?.valueChanges.subscribe(() => this.updateMapFromForm());
    this.form
      .get('longitud')
      ?.valueChanges.subscribe(() => this.updateMapFromForm());
  }

  private updateMapFromForm(): void {
    const lat = Number(this.form.get('latitud')?.value);
    const lng = Number(this.form.get('longitud')?.value);
    if (!isNaN(lat) && !isNaN(lng)) {
      const url = `https://www.google.com/maps?q=${lat},${lng}&hl=es&z=15&output=embed`;
      this.mapaUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
    }
  }

  /** Limpiar formulario */
  private limpiarFormulario(): void {
    this.form.reset({
      nombre: '',
      ubicacion: '',
      latitud: '',
      longitud: '',
      estado: '',
    });
    this.modo = 'crear';
    this.sucursal = null;
    this.mapaUrl = '';
  }

  /** Getter para el texto del botón de estado */
  get textoBotonEstado(): string | null {
    if (this.modo !== 'editar' || !this.sucursal?.estado) return null;
    const estado = this.sucursal.estado.toUpperCase().trim();
    return estado === 'ABIERTO' ? 'Cerrar sucursal' : 'Aperturar sucursal';
  }

  /** Cambiar estado de la sucursal desde el formulario */
  cambiarEstado() {
    if (!this.sucursal?.idSucursal) return;

    // Determinar nuevo estado: true si queremos abrir, false si queremos cerrar
    const abrir = this.sucursal.estado?.toUpperCase() === 'CERRADO';

    // Opcional: texto para mostrar
    const nuevoEstadoTexto = abrir ? 'ABIERTO' : 'CERRADO';

    this.logger.debug(
      `🔄 Cambiando estado de la sucursal ${this.sucursal.nombre} a ${nuevoEstadoTexto}`
    );

    this.sucursalService
      .cambiarEstado(this.sucursal.idSucursal, abrir)
      .subscribe({
        next: (res) => {
          if (!res) return;

          alert(res.message);

          if (res.success) {
            // Actualiza localmente
            this.sucursal!.estado = nuevoEstadoTexto;
            this.form.get('estado')?.setValue(nuevoEstadoTexto);

            // Cierra el modal
            this.close.emit();

            // Refresca la lista en el padre
            this.refresh.emit();
          }
        },
        error: (err) => {
          const mensaje =
            err.error?.message || 'Error al cambiar estado de la sucursal';
          this.logger.error(
            `❌ Error al cambiar estado sucursal ${this.sucursal?.idSucursal}`,
            err
          );
          alert(mensaje);
        },
      });
  }

  /** Guardar sucursal */
  guardarSucursal(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      alert('Complete los campos requeridos.');
      return;
    }

    // Preparar datos para enviar (sin estado)
    const { nombre, ubicacion, latitud, longitud } = this.form.value;
    const data: Partial<Sucursal> = {
      nombre: nombre!.trim(),
      ubicacion: ubicacion!.trim(),
      latitud: Number(latitud),
      longitud: Number(longitud),
    };

    if (this.modo === 'crear') {
      this.sucursalService
        .registrarSucursal({
          ...data,
          estado: 'ABIERTO',
        } as Sucursal)
        .subscribe({
          next: (res) => {
            alert(res.message);
            this.refresh.emit();
            this.close.emit();
            this.limpiarFormulario();
          },
          error: (err) => alert(err.error?.message || 'Error inesperado'),
        });
    } else if (this.sucursal?.idSucursal) {
      // Actualizar sin estado
      this.sucursalService
        .actualizarSucursal(this.sucursal.idSucursal, data as Sucursal)
        .subscribe({
          next: (res) => {
            alert(res.message);
            this.refresh.emit();
            this.close.emit();
            // opcional: actualizar formulario local con los nuevos datos
            this.form.patchValue(data);
            this.updateMapFromForm();
          },
          error: (err) => alert(err.error?.message || 'Error inesperado'),
        });
    }
  }

  /** Cancelar formulario */
  cancelarFormulario(): void {
    this.logger.debug('Cancelando formulario de sucursal...');
    this.close.emit();
    this.limpiarFormulario();
  }
}
