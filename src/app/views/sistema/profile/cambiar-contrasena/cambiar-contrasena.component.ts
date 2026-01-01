import { Component } from '@angular/core';
import { DataStatePanelComponent } from '../../../../shared/components/data-state-panel/data-state-panel.component';

@Component({
  selector: 'app-cambiar-contrasena',
  standalone: true,
  imports: [DataStatePanelComponent],
  templateUrl: './cambiar-contrasena.component.html',
  styleUrl: './cambiar-contrasena.component.scss',
})
export class CambiarContrasenaComponent {
  loading = false;
  errorMessage: string | null = null;
}
