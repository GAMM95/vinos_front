import {
  Component,
  Input,
  OnChanges,
  OnDestroy,
  SimpleChanges
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Observable, Subscription } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../empty-results/empty-results.component';

@Component({
  standalone: true,
  selector: 'app-visor-pdf',
  imports: [CommonModule, EmptyResultsComponent, LoadingSpinnerComponent],
  templateUrl: './visor-pdf.component.html',
  styleUrl: './visor-pdf.component.scss',
})
export class VisorPdfComponent implements OnChanges, OnDestroy {

  @Input() src$?: Observable<Blob>;
  @Input() blob?: Blob;
  @Input() loadingText: string = 'Cargando documento...';
  @Input() emptyText: string = 'No se pudo cargar el documento.';
  
  loading = false;
  pdfUrl: SafeResourceUrl | null = null;

  private objectUrl?: string;
  private subscription?: Subscription;

  constructor(
    private sanitizer: DomSanitizer,
    private logger: LoggerService
  ) { }

  ngOnChanges(changes: SimpleChanges): void {
    this.logger.debug('🔄 Cambios en VisorPdfComponent', changes);

    if (changes['src$'] && this.src$) {
      this.logger.info('📡 Cargando PDF desde Observable');
      this.cargarDesdeObservable();
    }

    if (changes['blob'] && this.blob) {
      this.logger.info('📦 Renderizando PDF desde Blob directo');
      this.setBlob(this.blob);
    }
  }

  private cargarDesdeObservable(): void {
    this.loading = true;
    this.limpiarPdf();

    // cancelar suscripción previa si existe
    if (this.subscription) {
      this.logger.debug('♻️ Cancelando suscripción previa');
      this.subscription.unsubscribe();
    }

    this.subscription = this.src$!.subscribe({
      next: (blob: Blob) => {
        this.logger.info('📄 PDF recibido correctamente');
        this.setBlob(blob);
        this.loading = false;
      },
      error: (err) => {
        this.logger.error('❌ Error al cargar PDF', err);
        this.loading = false;
      }
    });
  }

  private setBlob(blob: Blob): void {
    this.logger.debug('🧪 Procesando Blob', {
      size: blob.size,
      type: blob.type
    });

    this.limpiarPdf();
    this.objectUrl = URL.createObjectURL(blob);
    this.logger.debug('🔗 URL generada', this.objectUrl);
    this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.objectUrl);
    this.logger.info('✅ PDF listo para renderizar');
  }

  private limpiarPdf(): void {
    if (this.objectUrl) {
      this.logger.debug('🧹 Liberando URL anterior');
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = undefined;
    }

    this.pdfUrl = null;
  }

  ngOnDestroy(): void {
    this.logger.debug('🧹 Destruyendo VisorPdfComponent');

    if (this.subscription) {
      this.subscription.unsubscribe();
    }

    this.limpiarPdf();
  }
}