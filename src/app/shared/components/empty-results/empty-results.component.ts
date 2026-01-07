import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-results',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './empty-results.component.html',
  styleUrl: './empty-results.component.scss',
})
export class EmptyResultsComponent {
  @Input() visible = false;

  // Texto genérico si no hay búsqueda
  @Input() text = 'No hay información disponible.';

  // Término de búsqueda opcional
  @Input() searchTerm?: string;

  get displayText(): string {
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      return `Ups… no encontramos coincidencias para "${this.searchTerm}"`;
    }
    return this.text;
  }
}
