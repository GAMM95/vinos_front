import { Component, Input } from '@angular/core';
import { LoggerService } from '../../../core/services/logger.service';
import { VinoCompraView } from '../../../models/views/vinoCompraView';

@Component({
  selector: 'app-carrito-compra',
  standalone: true,
  imports: [],
  templateUrl: './carrito-compra.component.html',
  styleUrls: ['./carrito-compra.component.scss'],
})
export class CarritoCompraComponent {

  @Input() vinosSeleccionados: VinoCompraView[] = []; 

  constructor(private logger: LoggerService) {}
  
  agregarVinos() {
    this.logger.info('Agregando vinos al carrito...', this.vinosSeleccionados);
  }
}
