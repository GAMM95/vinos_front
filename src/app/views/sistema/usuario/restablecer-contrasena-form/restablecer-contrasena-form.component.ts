import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnInit,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../../../services/sistema/usuario/usuario.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { Usuario } from '../../../../models/usuario';

@Component({
  selector: 'app-restablecer-contrasena-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './restablecer-contrasena-form.component.html',
  styleUrl: './restablecer-contrasena-form.component.scss',
})
export class RestablecerContrasenaFormComponent implements OnInit, OnChanges {
  @Input() usuario: Usuario | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  loading = false;
  passwordsMismatch = false;

  form = new FormGroup({
    password: new FormControl('', Validators.required),
    passwordConfirm: new FormControl('', Validators.required),
  });

  constructor(
    private usuarioService: UsuarioService,
    private logger: LoggerService
  ) {}

  // Indica si el formulario está listo para enviar
  get puedeEnviar(): boolean {
    return this.form.valid && !this.passwordsMismatch && !this.loading;
  }

  // Exponer loading al padre
  get estaCargando(): boolean {
    return this.loading;
  }

  ngOnInit(): void {
    this.initPasswordValidation();
  }

  ngOnChanges(): void {
    if (!this.usuario) return;
    this.form.reset();
    this.passwordsMismatch = false;
  }

  /** Validación profesional en tiempo real */
  private initPasswordValidation(): void {
    this.form.valueChanges.subscribe(({ password, passwordConfirm }) => {
      if (!passwordConfirm) {
        this.passwordsMismatch = false;
        return;
      }

      // Solo comparar hasta la longitud escrita
      const parcialPassword = password?.substring(0, passwordConfirm.length);

      this.passwordsMismatch = parcialPassword !== passwordConfirm;
    });
  }

  /** Restablecer contraseña */
  restablecerContrasena(): void {
    this.logger.debug('🔑 Intentando restablecer contraseña');

    if (!this.usuario) return;
    if (this.form.invalid || this.passwordsMismatch) return;

    const { password } = this.form.value;

    this.loading = true;

    this.logger.info(
      `🔑 Restableciendo contraseña usuario ID ${this.usuario.idUsuario}`
    );

    this.usuarioService
      .resetearPassword(this.usuario.idUsuario, password!)
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.logger.debug('📥 Respuesta del backend:', res);

          if (!res.success) {
            alert(res.message);
            return;
          }

          alert(res.data || 'Contraseña restablecida correctamente.');
          this.refresh.emit();
          this.close.emit();
          this.form.reset();
        },
        error: () => {
          this.loading = false;
          alert('Ocurrió un error al restablecer la contraseña.');
        },
      });
  }

  cancelarFormulario(): void {
    this.form.reset();
    this.close.emit();
  }
}
