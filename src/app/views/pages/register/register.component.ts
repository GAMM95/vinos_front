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
import { RegisterService } from '../../../services/register/register.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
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
    private router: Router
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
      console.warn('Formulario inválido:', this.form.value);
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

    console.log('Intentando registrar usuario con:', formData);

    this.registerService.registrar(formData).subscribe({
      next: (res: boolean) => {
        this.loading = false;
        console.log('Resultado del registro:', res);
        if (res) {
          console.log('Registro exitoso, redirigiendo al login...');
          this.success = true;
          setTimeout(() => this.router.navigate(['/']), 1500);
        } else {
          console.warn('Registro fallido');
          this.error = true;
        }
      },
      error: (err) => {
        this.loading = false;
        this.error = true;
        console.error('Error al llamar al servicio de registro:', err);
      },
    });
  }
}
