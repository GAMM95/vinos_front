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
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RegisterService } from '../../../auth/services/register/register.service';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Register } from '../../models/register.model';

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
  ],
})
export class RegisterComponent {
  form;
  loading = false;
  success = false;
  error = false;

  constructor(
    private fb: FormBuilder,
    private registerService: RegisterService,
    private router: Router,
    private logger: LoggerService
  ) {
    this.form = this.fb.group({
      nombres: ['', Validators.required],
      apellidoPaterno: ['', Validators.required],
      apellidoMaterno: ['', Validators.required],
      username: ['', Validators.required],
      password: ['', [Validators.required, Validators.minLength(5)]],
    });
  }

  // registrarUsuario() {
  //   this.error = false;
  //   this.success = false;

  //   // Validar formulario Angular
  //   if (this.form.invalid) {
  //     this.logger.warn('⚠️ Formulario inválido. Verifique los campos.');
  //     Object.keys(this.form.controls).forEach((field) => {
  //       const control = this.form.get(field);
  //       if (control?.errors?.['required']) {
  //         this.logger.warn(`El campo "${field}" es obligatorio.`);
  //       } else if (control?.errors?.['minlength']) {
  //         this.logger.warn(
  //           `El campo "${field}" debe tener al menos ${control.errors['minlength'].requiredLength} caracteres.`
  //         );
  //       }
  //     });
  //     return;
  //   }

  //   this.loading = true;

  //   // Forzar que todos los valores sean string (no null)
  //   const formData: Register = {
  //     nombres: this.form.get('nombres')?.value || '',
  //     apellidoPaterno: this.form.get('apellidoPaterno')?.value || '',
  //     apellidoMaterno: this.form.get('apellidoMaterno')?.value || '',
  //     username: this.form.get('username')?.value || '',
  //     password: this.form.get('password')?.value || '',
  //   };

  //   this.logger.info('📝 Intentando registrar usuario...', formData.username);
  //   this.logger.debug('📤 Datos enviados al backend:', formData);

  //   this.registerService.registrar(formData).subscribe({
  //     next: (res: ResponseVO) => {
  //       this.loading = false;

  //       if (res.success) {
  //         this.logger.success(`✅ ${res.message || 'Registro exitoso'}`);
  //         this.success = true;

  //         setTimeout(() => {
  //           this.logger.info('➡️ Redirigiendo al login...');
  //           this.router.navigate(['/']);
  //         }, 1500);
  //       } else {
  //         this.logger.warn(
  //           `⚠️ ${res.message || 'No se pudo registrar el usuario.'}`
  //         );
  //         this.error = true;
  //       }
  //     },
  //     error: (err) => {
  //       this.loading = false;
  //       this.error = true;

  //       const mensaje =
  //         err?.error?.message || 'Error de conexión con el servidor.';
  //       this.logger.error('❌ Error en el servicio de registro:', mensaje);
  //     },
  //   });
  // }
  registrarUsuario() {
  this.error = false;
  this.success = false;

  // Validación de campos vacíos y longitud de contraseña
  const nombres = this.form.get('nombres')?.value?.trim();
  const apellidoPaterno = this.form.get('apellidoPaterno')?.value?.trim();
  const apellidoMaterno = this.form.get('apellidoMaterno')?.value?.trim();
  const username = this.form.get('username')?.value?.trim();
  const password = this.form.get('password')?.value?.trim();

  if (!nombres && !apellidoPaterno && !apellidoMaterno && !username && !password) {
    window.alert('Por favor, complete todos los campos obligatorios.');
    return;
  }
  if (!nombres) { window.alert('El campo "Nombres" es obligatorio.'); return; }
  if (!apellidoPaterno) { window.alert('El campo "Apellido Paterno" es obligatorio.'); return; }
  if (!apellidoMaterno) { window.alert('El campo "Apellido Materno" es obligatorio.'); return; }
  if (!username) { window.alert('El campo "Usuario" es obligatorio.'); return; }
  if (!password) { window.alert('El campo "Contraseña" es obligatorio.'); return; }
  if (password.length < 5) { window.alert('La contraseña debe tener al menos 5 caracteres.'); return; }

  this.loading = true;

  // Forzar que todos los valores sean string para el modelo Register
  const formData: Register = {
    nombres,
    apellidoPaterno,
    apellidoMaterno,
    username,
    password,
  };

  this.logger.info('📝 Intentando registrar usuario...', username);
  this.logger.debug('📤 Datos enviados al backend:', formData);

  this.registerService.registrar(formData).subscribe({
    next: (res: ResponseVO) => {
      this.loading = false;

      // Mostrar mensaje del backend en alerta
      window.alert(res.message || (res.success ? 'Registro exitoso' : 'No se pudo registrar el usuario.'));

      if (res.success) {
        this.logger.success(`✅ ${res.message}`);
        this.success = true;

        setTimeout(() => {
          this.logger.info('➡️ Redirigiendo al login...');
          this.router.navigate(['/']);
        }, 1500);
      } else {
        this.logger.warn(`⚠️ ${res.message}`);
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
      window.alert(mensaje);
    },
  });
}

}
