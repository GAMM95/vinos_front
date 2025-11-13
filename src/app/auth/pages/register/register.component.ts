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

  registrarUsuario() {
    if (this.form.invalid) {
      this.logger.warn('Formulario inválido:', this.form.value);
      return;
    }

    this.loading = true;
    this.error = false;
    this.success = false;

    const raw = this.form.getRawValue();
    const formData = {
      nombres: raw.nombres || '',
      apellidoPaterno: raw.apellidoPaterno || '',
      apellidoMaterno: raw.apellidoMaterno || '',
      username: raw.username || '',
      password: raw.password || '',
    };

    this.logger.info('Intentando registrar usuario...', formData.username);
    this.logger.debug('📤 Datos enviados al servicio:', formData);

    this.registerService.registrar(formData).subscribe({
      next: (res: boolean) => {
        this.loading = false;
        if (res) {
          this.logger.success('Registro exitoso ✅');
          this.success = true;

          setTimeout(() => {
            this.logger.info('➡️ Redirigiendo al login...');
            this.router.navigate(['/']);
          }, 1500);
        } else {
          this.logger.warn('Registro fallido ⚠️');
          this.error = true;
        }
      },
      error: (err) => {
        this.logger.error('❌ Error en el servicio de registro:', err);
        this.loading = false;
        this.error = true;
      },
    });
  }
}
