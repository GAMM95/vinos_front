import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnInit,
  ViewChild,
  inject,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';

import { UsuarioService } from '../../../../services/sistema/usuario/usuario.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { Usuario } from '../../../../models/usuario';
import { EyeToggleComponent } from '../../../../shared/components/eye-toggle/eye-toggle.component';
import { NotificationService } from '../../../../core/services/notification/notification.service';
import { RestorePassService } from '../../../../auth/services/restorePass/restore-pass.service';

@Component({
  selector: 'app-restablecer-contrasena-form',
  standalone: true,
  imports: [ReactiveFormsModule, EyeToggleComponent],
  templateUrl: './restablecer-contrasena-form.component.html',
  styleUrl: './restablecer-contrasena-form.component.scss',
})
export class RestablecerContrasenaFormComponent implements OnInit, OnChanges {
  @Input() usuario: Usuario | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();

  @ViewChild('newPasswordEye') newPasswordEye!: EyeToggleComponent;
  @ViewChild('confirmPasswordEye') confirmPasswordEye!: EyeToggleComponent;

  loading = false;
  passwordsMismatch = false;

  form = new FormGroup({
    password: new FormControl('', Validators.required),
    passwordConfirm: new FormControl('', Validators.required),
  });

  private restorePassService = inject(RestorePassService);
  private logger = inject(LoggerService);
  private notify = inject(NotificationService);

  ngOnInit(): void {
    this.initPasswordValidation();
  }

  ngOnChanges(): void {
    if (!this.usuario) return;
    this.resetForm();
  }

  /** Validación profesional en tiempo real */
  private initPasswordValidation(): void {
    this.form.valueChanges.subscribe(({ password, passwordConfirm }) => {
      if (!passwordConfirm) {
        this.passwordsMismatch = false;
        return;
      }
      const parcialPassword = password?.substring(0, passwordConfirm.length);
      this.passwordsMismatch = parcialPassword !== passwordConfirm;
    });
  }

  /** Método para resetear formulario y cerrar ojos */
  private resetForm(): void {
    this.form.reset();
    this.passwordsMismatch = false;
    // Cierra los toggles si existen
    this.newPasswordEye?.resetEye();
    this.confirmPasswordEye?.resetEye();
  }

  /** Indica si el formulario está listo para enviar */
  get puedeEnviar(): boolean {
    return this.form.valid && !this.passwordsMismatch && !this.loading;
  }

  /** Exponer loading al padre */
  get estaCargando(): boolean {
    return this.loading;
  }

  /** Restablecer contraseña */
  restablecerContrasena(): void {
    if (!this.usuario || this.form.invalid || this.passwordsMismatch) return;

    const { password } = this.form.value;
    this.loading = true;

    this.restorePassService
      .resetearPassword(this.usuario.idUsuario, password!)
      .subscribe({
        next: (res) => {
          this.loading = false;

          if (!res.success) {
            this.logger.warn('⚠️ Error al restablecer contraseña');
            this.notify.warning(res.message);
            return;
          } else {
            this.logger.info(res.message);
            this.notify.success(res.message);
            this.refresh.emit();
            this.close.emit();
            this.resetForm();
          }
        },
        error: (res) => {
          this.loading = false;
          this.logger.error(res.message || 'Error al restablecer contraseña');
          this.notify.error(res.message || 'Error al restablecer contraseña');
        },
      });
  }

  /** Cancelar formulario */
  cancelarFormulario(): void {
    this.logger.debug(
      'Cancelando formulario de restablecimiento de contraseña...',
    );
    this.resetForm();
    this.close.emit();
  }
}
