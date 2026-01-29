// pagination.component.ts
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  PaginationComponent as CoreUiPagination,
  PageItemDirective,
  PageLinkDirective,
  PaginationModule,
} from '@coreui/angular';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [
    CommonModule,
    CoreUiPagination,
    PageItemDirective,
    PageLinkDirective,
    PaginationModule,
  ],
  templateUrl: './pagination.component.html',
})
export class AppPaginationComponent {
  @Input() paginaActual = 1;
  @Input() totalPaginas = 1;
  @Input() maxPaginasVisibles = 2;
  @Input() align: 'start' | 'center' | 'end' = 'center';

  @Output() paginaChange = new EventEmitter<number>();

  cambiarPagina(pagina: number) {
    if (pagina < 1 || pagina > this.totalPaginas) return;
    this.paginaChange.emit(pagina);
  }

  cambiarPaginaDesdeTemplate(p: number | string) {
    if (typeof p === 'number') {
      this.cambiarPagina(p);
    }
  }

  anterior() {
    if (this.paginaActual > 1) {
      this.paginaChange.emit(this.paginaActual - 1);
    }
  }

  siguiente() {
    if (this.paginaActual < this.totalPaginas) {
      this.paginaChange.emit(this.paginaActual + 1);
    }
  }

  get paginasVisibles(): (number | string)[] {
    const total = this.totalPaginas;
    const actual = this.paginaActual;
    const max = this.maxPaginasVisibles;

    const paginas: (number | string)[] = [];

    if (total <= max + 2) {
      for (let i = 1; i <= total; i++) paginas.push(i);
      return paginas;
    }

    paginas.push(1);

    let inicio = Math.max(2, actual - Math.floor(max / 2));
    let fin = Math.min(total - 1, actual + Math.floor(max / 2));

    if (inicio > 2) paginas.push('...');

    for (let i = inicio; i <= fin; i++) paginas.push(i);

    if (fin < total - 1) paginas.push('...');

    paginas.push(total);

    return paginas;
  }
}
