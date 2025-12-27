import { Component } from '@angular/core';
import { Catalogo } from '../../../models/catalogo';

@Component({
  selector: 'app-catalogo',
  imports: [],
  templateUrl: './catalogo.component.html',
  styleUrl: './catalogo.component.scss',
})
export class CatalogoComponent {
  catalogos: Catalogo[] = [];
  loading = true;
  
}
