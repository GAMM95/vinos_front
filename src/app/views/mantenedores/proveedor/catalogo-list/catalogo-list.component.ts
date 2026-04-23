import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Proveedor } from '../../../../models/proveedor';
import { CatalogoView } from '../../../../models/dto/views/catalogoView';
import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { TipoVino } from '../../../../models/enum/tipoVino';
import { ReactiveFormsModule } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { of, Subject } from 'rxjs';

@Component({
  selector: 'app-catalogo-list',
  standalone: true,
  imports: [
    CommonModule,
    LoadingSpinnerComponent,
    CurrencyPipe,
    EmptyResultsComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './catalogo-list.component.html',
  styleUrls: ['./catalogo-list.component.scss'],
})
export class CatalogoListComponent implements OnInit, OnChanges, OnDestroy {
  private search$ = new Subject<string>();
  private destroy$ = new Subject<void>();

  @Input() proveedor!: Proveedor;
  @Output() close = new EventEmitter<void>();

  loading = true;
  buscando = false;
  terminoBusqueda = '';

  // Data completa (sin filtrar)
  catalogosCompletos: CatalogoView[] = [];

  // Data filtrada por búsqueda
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
  ) { }

  ngOnInit(): void {
    this.search$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        switchMap((term) => {
          this.terminoBusqueda = term;

          if (!this.proveedor?.idProveedor) return of(null);

          // Si no hay término de búsqueda, usar datos completos
          if (!term.trim()) {
            this.procesarCatalogos({ success: true, data: this.catalogosCompletos });
            return of(null);
          }

          this.buscando = true;

          return this.catalogoService.filtrarCatalogos(
            this.proveedor.idProveedor,
            term
          );
        })
      )
      .subscribe({
        next: (res) => {
          if (!res) return;
          this.procesarCatalogos(res);
          this.buscando = false;
        },
        error: (err) => {
          this.logger.error('❌ Error en búsqueda', err);
          this.buscando = false;
        },
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['proveedor'] && this.proveedor?.idProveedor) {
      this.terminoBusqueda = '';
      this.search$.next('');

      this.logger.info(
        `📦 Cargando catálogo para proveedor ${this.proveedor.razonSocial}`
      );

      this.cargarCatalogos();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onSearch(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    this.search$.next(value);
  }

  limpiarBusqueda(): void {
    this.terminoBusqueda = '';
    this.search$.next('');
  }

  private cargarCatalogos(): void {
    this.loading = true;

    this.catalogoService
      .filtrarCatalogos(this.proveedor.idProveedor!)
      .subscribe({
        next: (res) => {
          if (res.success && res.data) {
            // Guardar datos completos
            this.catalogosCompletos = (res.data as CatalogoView[]).map((c) => ({
              ...c,
              tipoVino: this.mapTipoVinoBackend(c.tipoVino),
            }));
          } else {
            this.catalogosCompletos = [];
          }

          this.procesarCatalogos(res);
        },
        error: (err) => {
          this.logger.error('❌ Error al cargar catálogos', err);
          this.loading = false;
        },
      });
  }

  private procesarCatalogos(res: any): void {
    if (res.success && res.data) {
      this.catalogos = (res.data as CatalogoView[]).map((c) => ({
        ...c,
        tipoVino: this.mapTipoVinoBackend(c.tipoVino),
      }));

      this.catalogosEnvasados = this.catalogos.filter(
        (c) => c.tipoVino === TipoVino.ENVASADO
      );

      this.catalogosGranel = this.catalogos.filter(
        (c) => c.tipoVino === TipoVino.A_GRANEL
      );

      this.logger.info(
        `🍾 Envasados: ${this.catalogosEnvasados.length} | 🛢 Granel: ${this.catalogosGranel.length}`
      );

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
  }

  // private mapTipoVinoBackend(tipo: string): TipoVino {
  //   switch (tipo) {
  //     case 'Envasado':
  //       return TipoVino.ENVASADO;
  //     case 'A granel':
  //       return TipoVino.A_GRANEL;
  //     default:
  //       this.logger.warn(`⚠️ Tipo de vino desconocido: ${tipo}`);
  //       return tipo as TipoVino;
  //   }
  // }
  private mapTipoVinoBackend(tipo: string): TipoVino {
    switch (tipo) {

      case 'ENVASADO':
      case 'Envasado':
        return TipoVino.ENVASADO;

      case 'A_GRANEL':
      case 'A granel':
        return TipoVino.A_GRANEL;

      default:
        this.logger.warn(`⚠️ Tipo de vino desconocido: ${tipo}`);
        return tipo as TipoVino;
    }
  }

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

  get hayCatalogos(): boolean {
    return this.catalogosCompletos.length > 0;
  }

  get hayResultados(): boolean {
    return this.catalogosEnvasados.length > 0 || this.catalogosGranel.length > 0;
  }

  cancelarFormulario(): void {
    this.logger.debug('🚫 Cerrando vista de catálogo');
    this.close.emit();
  }
}