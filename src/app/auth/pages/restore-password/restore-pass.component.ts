import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  ContainerComponent,
  FormControlDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent,
} from '@coreui/angular';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RestorePassService } from '../../services/restorePass/restore-pass.service';
import { ActivatedRoute, Router } from '@angular/router';
import { LoggerService } from '../../../core/services/logger.service';
import { EyeToggleComponent } from '../../../shared/components/eye-toggle/eye-toggle.component';
import { PasswordStrengthComponent } from '../../../shared/components/password-strength/password-strength.component';

@Component({
  selector: 'app-restore-pass',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IconDirective,
    ButtonDirective,
    CardBodyComponent,
    CardComponent,
    ColComponent,
    ContainerComponent,
    FormControlDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    RowComponent,
    EyeToggleComponent,
    PasswordStrengthComponent,
  ],
  templateUrl: './restore-pass.component.html',
  styleUrl: './restore-pass.component.scss',
})
export class RestorePassComponent {
  form: FormGroup;

  token = '';
  loading = false;

  mensaje: string | null = null; // éxito
  error: string | null = null; // error backend

  constructor(
    private fb: FormBuilder,
    private restorePassService: RestorePassService,
    private route: ActivatedRoute,
    private router: Router,
    private logger: LoggerService
  ) {
    this.form = this.fb.group(
      {
        nuevaPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmarPassword: ['', Validators.required],
      },
      { validators: this.passwordsMatch }
    );

    this.route.queryParams.subscribe((params) => {
      this.token = params['token'] || '';

      if (!this.token) {
        this.error = 'Token inválido o no proporcionado';
      }
    });
  }

  /** Validador: las contraseñas deben coincidir */
  private passwordsMatch(control: AbstractControl): ValidationErrors | null {
    const p1 = control.get('nuevaPassword')?.value;
    const p2 = control.get('confirmarPassword')?.value;
    return p1 === p2 ? null : { passwordsMismatch: true };
  }

  /** Getter para el mensaje de error de coincidencia */
  get passwordsMismatch(): boolean {
    const mismatch = this.form.errors?.['passwordsMismatch'] === true;
    const touched =
      this.form.get('confirmarPassword')?.touched === true ||
      this.form.get('confirmarPassword')?.dirty === true;

    return mismatch && touched;
  }

  /** Valor actual de la contraseña */
  get passwordValue(): string {
    return this.form.get('nuevaPassword')?.value || '';
  }

  /** Enviar nueva contraseña */
  restablecerPassword() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.token) {
      this.error = 'Token inválido o expirado';
      return;
    }

    this.loading = true;
    this.error = null;
    this.mensaje = null;

    const nuevaPassword = this.form.value.nuevaPassword.trim();

    this.restorePassService
      .restaurarPassword(this.token, nuevaPassword)
      .subscribe({
        next: (res) => {
          this.loading = false;

          if (res.success) {
            this.mensaje =
              res.message ||
              'Contraseña cambiada con éxito. Redirigiendo al login...';

            setTimeout(() => {
              this.router.navigate(['/login']);
            }, 3000);
          } else {
            this.error = res.message || 'Error al restablecer la contraseña';
          }
        },
        error: () => {
          this.loading = false;
          this.error = 'Error al restablecer la contraseña';
        },
      });
  }
}
