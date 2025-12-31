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
import { CommonModule } from '@angular/common';
import { Usuario } from '../../../../models/usuario';
import { UsuarioService } from '../../../../services/sistema/usuario/usuario.service';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormModule, ButtonModule, CommonModule],
  templateUrl: './usuario-form.component.html',
  styleUrl: './usuario-form.component.scss',
})
export class UsuarioFormComponent implements OnChanges {
  @Input() usuario: Usuario | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  // Formulario reactivo
  form: FormGroup = new FormGroup({
    username: new FormControl('', Validators.required),
    nombres: new FormControl('', Validators.required),
    apellidoPaterno: new FormControl('', Validators.required),
    apellidoMaterno: new FormControl('', Validators.required),
    celular: new FormControl(''),
    domicilio: new FormControl(''),
  });

  // Constructor
  constructor(private usuarioService: UsuarioService) {}

  /** Detectar cambios en las propiedades de entrada */
  ngOnChanges(): void {
    if (!this.usuario) return;

    this.form.reset();

    this.form.patchValue({
      username: this.usuario.username,
      nombres: this.usuario.persona?.nombres,
      apellidoPaterno: this.usuario.persona?.apellidoPaterno,
      apellidoMaterno: this.usuario.persona?.apellidoMaterno,
      celular: this.usuario.persona?.celular,
      domicilio: this.usuario.persona?.domicilio,
    });
  }

  /** Actualizar usuario */
  actualizarUsuario(): void {
    if (this.form.invalid || !this.usuario || !this.usuario.persona) return;

    const usuarioActualizado: Usuario = {
      idUsuario: this.usuario.idUsuario,
      username: this.form.value.username!,
      rol: this.usuario.rol,
      estado: this.usuario.estado,
      rutaFoto: this.usuario.rutaFoto,
      persona: {
        idPersona: this.usuario.persona.idPersona, 
        nombres: this.form.value.nombres!,
        apellidoPaterno: this.form.value.apellidoPaterno!,
        apellidoMaterno: this.form.value.apellidoMaterno!,
        celular: this.form.value.celular,
        domicilio: this.form.value.domicilio,
      },
    };

    this.usuarioService
      .actualizarUsuario(usuarioActualizado.idUsuario, usuarioActualizado)
      .subscribe({
        next: (res) => {
          if (!res.success) {
            alert(res.message);
            return;
          }
          alert(res.message);
          this.refresh.emit();
          this.close.emit();
        },
        error: () => alert('Error al actualizar usuario'),
      });
  }

  /** Cancelar formulario */
  cancelarFormulario() {
    console.log('Cancelando formulario de usuario...');
    this.form.reset();
    this.close.emit();
  }
}
