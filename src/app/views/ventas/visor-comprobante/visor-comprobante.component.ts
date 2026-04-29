import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from "@angular/common";
import { VentasService } from '../../../services/ventas/ventas/ventas.service';
import { LoggerService } from '../../../core/services/logger.service';
import { VentasView } from '../../../models/dto/views/VentasView';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';

@Component({
  standalone: true,
  selector: 'app-visor-comprobante',
  imports: [CommonModule, LoadingSpinnerComponent, EmptyResultsComponent],
  templateUrl: './visor-comprobante.component.html',
})
export class VisorComprobanteComponent implements OnChanges {

  @Input() venta!: VentasView;
  @Output() printFinished = new EventEmitter<void>(); // avisar que se ha imprimido

  loading = false;
  pdfUrl!: SafeResourceUrl;

  constructor(
    private ventasService: VentasService,
    private logger: LoggerService,
    private sanitizer: DomSanitizer
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['venta'] && this.venta?.idVenta) {
      this.cargarPdf();
    }
  }

  private cargarPdf(): void {
    this.loading = true;
    this.pdfUrl = null as any; // limpiar visor anterior

    this.ventasService.verComprobante(this.venta.idVenta)
      .subscribe({
        next: (blob) => {
          const url = URL.createObjectURL(blob);

          // SOLUCIÓN AL ERROR NG0904
          this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);

          this.loading = false;
          this.logger.info('📄 PDF cargado correctamente');
        },
        error: (err) => {
          this.logger.error('❌ Error cargando PDF', err);
          this.loading = false;
        }
      });
  }

  /** Reimprimir ticket */
  reimprimirTicket(): void {
    if (!this.venta?.idVenta) return;

    this.ventasService.reimprimirTicket(this.venta.idVenta)
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const iframe = document.createElement('iframe');
          iframe.style.display = 'none';
          iframe.src = url;

          document.body.appendChild(iframe);

          this.printFinished.emit();
          iframe.onload = () => {
            iframe.contentWindow?.print();
          };
          this.logger.debug('🖨️ Ticket enviado a impresión');
        },
        error: (err) => {
          this.logger.error('❌ Error reimprimiendo ticket', err);
        }
      });
  }

}