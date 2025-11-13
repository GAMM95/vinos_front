// import { Component } from '@angular/core';
// import { CommonModule } from '@angular/common';
// import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
// import { Router, RouterLink } from '@angular/router';
// // import { RegisterService } from '../../services/register/registerService';

// // Angular Material
// // import { MaterialModule } from '../../../material-module';

// @Component({
//   selector: 'app-register',
//   standalone: true,
//   imports: [
//     CommonModule,
//     ReactiveFormsModule,
//     // MaterialModule,
//     RouterLink,
//   ],
//   templateUrl: './register.html',
//   styleUrls: ['./register.css'],
// })
// export class RegisterComponent {
//   form;
//   loading = false;
//   success = false;
//   error = false;
//   hidePassword = true;

//   constructor(
//     private fb: FormBuilder,
//     // private registerService: RegisterService,
//     private router: Router
//   ) {
//     this.form = this.fb.group({
//       nombres: ['', Validators.required],
//       apellidoPaterno: ['', Validators.required],
//       apellidoMaterno: ['', Validators.required],
//       username: ['', Validators.required],
//       password: ['', [Validators.required, Validators.minLength(5)]],
//     });
//   }

//   registrar() {
//     if (this.form.invalid) {
//       console.warn('Formulario inválido:', this.form.value);
//       return;
//     }

//     this.loading = true;
//     this.error = false;
//     this.success = false;

//     const raw = this.form.getRawValue();
//     const formData = {
//       nombres: raw.nombres || '',
//       apellidoPaterno: raw.apellidoPaterno || '',
//       apellidoMaterno: raw.apellidoMaterno || '',
//       username: raw.username || '',
//       password: raw.password || '',
//     };

//     console.log('Intentando registrar usuario con:', formData);

//     this.registerService.registrar(formData).subscribe({
//       next: (res: boolean) => {
//         this.loading = false;
//         console.log('Resultado del registro:', res);
//         if (res) {
//           console.log('Registro exitoso, redirigiendo al login...');
//           this.success = true;
//           setTimeout(() => this.router.navigate(['/']), 1500);
//         } else {
//           console.warn('Registro fallido');
//           this.error = true;
//         }
//       },
//       error: (err) => {
//         this.loading = false;
//         this.error = true;
//         console.error('Error al llamar al servicio de registro:', err);
//       },
//     });
//   }
// }
