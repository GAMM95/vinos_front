import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Proveedor } from '../../../../models/proveedor';
import { CatalogoView } from '../../../../models/dto/views/catalogoView';
import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { TipoVino } from '../../../../models/enum/tipoVino';

@Component({
  selector: 'app-catalogo-list',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSpinnerComponent,
    CurrencyPipe,
    EmptyResultsComponent,
  ],
  templateUrl: './catalogo-list.component.html',
  styleUrls: ['./catalogo-list.component.scss'],
})
export class CatalogoListComponent implements OnChanges {
  @Input() proveedor!: Proveedor;
  @Output() close = new EventEmitter<void>();

  loading = true;

  // Data normalizada
  catalogos: CatalogoView[] = [];

  // Separados por tipo
  catalogosEnvasados: CatalogoView[] = [];
  catalogosGranel: CatalogoView[] = [];

  // Envasado
  vinosEnvasado: string[] = [];
  presentacionesEnvasado: string[] = [];
  matrizEnvasado: {
    [vino: string]: { [presentacion: string]: CatalogoView };
  } = {};

  // Granel
  vinosGranel: string[] = [];
  presentacionesGranel: string[] = [];
  matrizGranel: {
    [vino: string]: { [presentacion: string]: CatalogoView };
  } = {};

  constructor(
    private catalogoService: CatalogoService,
    private logger: LoggerService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proveedor'] && this.proveedor?.idProveedor) {
      this.logger.info(
        `📦 Cargando catálogo para proveedor ${this.proveedor.razonSocial}`
      );
      this.cargarCatalogos();
    }
  }


  private cargarCatalogos(): void {
    this.loading = true;

    this.catalogoService
      .filtrarCatalogos({ idProveedor: this.proveedor.idProveedor })
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            // 1. Normalizar tipoVino desde backend → enum
            this.catalogos = (res.data as CatalogoView[]).map((c) => ({
              ...c,
              tipoVino: this.mapTipoVinoBackend(c.tipoVino),
            }));

            // 2. Separar por tipo usando enum
            this.catalogosEnvasados = this.catalogos.filter(
              (c) => c.tipoVino === TipoVino.ENVASADO
            );

            this.catalogosGranel = this.catalogos.filter(
              (c) => c.tipoVino === TipoVino.A_GRANEL
            );

            this.logger.info(
              `🍾 Envasados: ${this.catalogosEnvasados.length} | 🛢 Granel: ${this.catalogosGranel.length}`
            );

            // 3. Construir matrices
            const envasado = this.construirMatriz(this.catalogosEnvasados);
            this.vinosEnvasado = envasado.vinos;
            this.presentacionesEnvasado = envasado.presentaciones;
            this.matrizEnvasado = envasado.matriz;

            const granel = this.construirMatriz(this.catalogosGranel);
            this.vinosGranel = granel.vinos;
            this.presentacionesGranel = granel.presentaciones;
            this.matrizGranel = granel.matriz;
          } else {
            this.catalogos = [];
            this.catalogosEnvasados = [];
            this.catalogosGranel = [];
          }

          this.loading = false;
        },
        error: (err) => {
          this.logger.error('❌ Error al cargar catálogos', err);
          this.loading = false;
        },
      });
  }

  // Traduce lo que manda el backend al enum real
  private mapTipoVinoBackend(tipo: string): TipoVino {
    switch (tipo) {
      case 'Envasado':
        return TipoVino.ENVASADO;
      case 'A granel':
        return TipoVino.A_GRANEL;
      default:
        this.logger.warn(`⚠️ Tipo de vino desconocido: ${tipo}`);
        return tipo as TipoVino;
    }
  }

  // Para mostrar bonito en la UI
  getTipoVinoLabel(tipo: TipoVino): string {
    switch (tipo) {
      case TipoVino.ENVASADO:
        return 'Envasado';
      case TipoVino.A_GRANEL:
        return 'A granel';
      default:
        return tipo;
    }
  }

  private construirMatriz(catalogos: CatalogoView[]) {
    const vinos = Array.from(new Set(catalogos.map((c) => c.nombreVino)));
    const presentaciones = Array.from(
      new Set(catalogos.map((c) => c.presentacion))
    );

    const matriz: {
      [vino: string]: { [presentacion: string]: CatalogoView };
    } = {};

    vinos.forEach((vino) => {
      matriz[vino] = {};
      presentaciones.forEach((pres) => {
        const cat = catalogos.find(
          (c) => c.nombreVino === vino && c.presentacion === pres
        );
        if (cat) {
          matriz[vino][pres] = cat;
        }
      });
    });

    return { vinos, presentaciones, matriz };
  }

  cancelarFormulario(): void {
    this.logger.debug('🚫 Cerrando vista de catálogo');
    this.close.emit();
  }
}
