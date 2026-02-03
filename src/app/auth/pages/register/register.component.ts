import { Component } from '@angular/core';

import { IconDirective } from '@coreui/icons-angular';
import {
  ButtonDirective,
  CardBodyComponent,
  CardComponent,
  ColComponent,
  ContainerComponent,
  FormControlDirective,
  FormDirective,
  InputGroupComponent,
  InputGroupTextDirective,
  RowComponent,
} from '@coreui/angular';
import { RouterModule, Router } from '@angular/router';
import {
  ReactiveFormsModule,
  FormBuilder,
  Validators,
  AsyncValidatorFn,
  AbstractControl,
} from '@angular/forms';
import { RegisterService } from '../../../auth/services/register/register.service';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Register } from '../../models/register.model';
import { EyeToggleComponent } from '../../../shared/components/eye-toggle/eye-toggle.component';
import { catchError, debounceTime, first, map, of, switchMap } from 'rxjs';
import { UsuarioService } from '../../../services/sistema/usuario/usuario.service';
import { NotificationService } from '../../../core/services/notification/notification.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  standalone: true,
  imports: [
    ContainerComponent,
    RowComponent,
    ColComponent,
    CardComponent,
    CardBodyComponent,
    FormDirective,
    InputGroupComponent,
    InputGroupTextDirective,
    IconDirective,
    FormControlDirective,
    ButtonDirective,
    RouterModule,
    ReactiveFormsModule,
    EyeToggleComponent,
  ],
})
export class RegisterComponent {
  form;
  loading = false;
  success = false;
  error = false;

  usernameStatus: 'checking' | 'available' | 'taken' | null = null;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private registerService: RegisterService,
    private router: Router,
    private logger: LoggerService,
    private notify: NotificationService,
  ) {
    this.form = this.fb.group({
      nombres: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      email: ['', Validators.required],
      username: [
        '',
        {
          validators: [Validators.required],
          asyncValidators: [this.usernameValidator()],
          updateOn: 'change',
        },
      ],
      password: ['', [Validators.required, Validators.minLength(5)]],
    });

    // Llamar al método que observa el campo username
    this.verificarNulidadUsername();
  }

  /** Validación del username */
  private usernameValidator(): AsyncValidatorFn {
    return (control: AbstractControl) => {
      if (!control.value?.trim()) {
        this.usernameStatus = null;
        return of(null);
      }

      this.usernameStatus = 'checking';
      return of(control.value).pipe(
        debounceTime(500),
        switchMap((username) =>
          this.usuarioService.verificarUsername(username).pipe(
            map((disponible: boolean) => {
              this.usernameStatus = disponible ? 'available' : 'taken';
              return disponible ? null : { usernameTaken: true };
            }),
            catchError(() => {
              this.usernameStatus = 'taken';
              return of({ usernameTaken: true });
            }),
            first(),
          ),
        ),
      );
    };
  }

  /** Registra el usuario */
  registrarUsuario() {
    this.error = false;
    this.success = false;

    // Validación de campos vacíos y longitud de contraseña
    const nombres = this.form.get('nombres')?.value?.trim();
    const apellidoPaterno = this.form.get('apellidoPaterno')?.value?.trim();
    const apellidoMaterno = this.form.get('apellidoMaterno')?.value?.trim();
    const username = this.form.get('username')?.value?.trim();
    const email = this.form.get('email')?.value?.trim();
    const password = this.form.get('password')?.value?.trim();

    if (
      !nombres &&
      !apellidoPaterno &&
      !apellidoMaterno &&
      !email &&
      !username &&
      !password
    ) {
      this.notify.warning('Por favor, complete todos los campos obligatorios.');
      return;
    }
    if (!nombres) {
      this.notify.warning('El campo "Nombres" es obligatorio.');
      return;
    }
    if (!apellidoPaterno) {
      this.notify.warning('El campo "Apellido Paterno" es obligatorio.');
      return;
    }
    if (!apellidoMaterno) {
      this.notify.warning('El campo "Apellido Materno" es obligatorio.');
      return;
    }
    if (!email) {
      this.notify.warning('El campo "Email" es obligatorio.');
      return;
    }
    if (!username) {
      this.notify.warning('El campo "Usuario" es obligatorio.');
      return;
    }
    if (!password) {
      this.notify.warning('El campo "Contraseña" es obligatorio.');
      return;
    }
    if (password.length < 5) {
      this.notify.warning('La contraseña debe tener al menos 5 caracteres.');
      return;
    }

    this.loading = true;

    // Forzar que todos los valores sean string para el modelo Register
    const formData: Register = {
      nombres,
      apellidoPaterno,
      apellidoMaterno,
      email,
      username,
      password,
    };

    this.logger.info('📝 Intentando registrar usuario...', username);
    this.logger.debug('📤 Datos enviados al backend:', formData);

    this.registerService.registrar(formData).subscribe({
      next: (res: ResponseVO) => {
        this.loading = false;

        if (res.success) {
          this.logger.success(`✅ ${res.message}`);
          this.notify.success(res.message);
          this.success = true;

          setTimeout(() => {
            this.logger.info('➡️ Redirigiendo al login...');
            this.router.navigate(['/']);
          }, 2500);
        } else {
          this.logger.warn(`⚠️ ${res.message}`);
          this.notify.error(res.message || 'No se pudo registrar el usuario');
          this.error = true;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = true;

        const mensaje =
          err?.error?.message || 'Error de conexión con el servidor.';
        this.logger.error('❌ Error en el servicio de registro:', mensaje);

        // Mostrar alerta de error
        this.notify.error(err?.error?.message || 'Error al registrar');
      },
    });
  }

  /** Verifica si el username está vacío */
  private verificarNulidadUsername(): void {
    // Resetea el usernameStatus cuando el campo está vacío
    this.form.get('username')?.valueChanges.subscribe((value) => {
      if (!value || !value.trim()) {
        this.usernameStatus = null;
      }
    });
  }
}
