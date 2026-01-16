// import {
//   Component,
//   EventEmitter,
//   Input,
//   OnChanges,
//   Output,
//   SimpleChanges,
// } from '@angular/core';
// import { Proveedor } from '../../../../models/proveedor';
// import { CatalogoView } from '../../../../models/views/catalogoView';
// import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
// import { LoggerService } from '../../../../core/services/logger.service';
// import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
// import { CurrencyPipe, CommonModule } from '@angular/common';

// @Component({
//   selector: 'app-catalogo-list',
//   standalone: true,
//   imports: [LoadingSpinnerComponent, CommonModule, CurrencyPipe],
//   templateUrl: './catalogo-list.component.html',
//   styleUrls: ['./catalogo-list.component.scss'],
// })
// export class CatalogoListComponent implements OnChanges {
//   @Input() proveedor!: Proveedor;
//   @Output() close = new EventEmitter<void>();

//   catalogos: CatalogoView[] = [];
//   vinos: string[] = []; // Vinos únicos
//   presentaciones: string[] = []; // Presentaciones únicas (ahora desde `presentacion`)
//   tiposVino: string[] = []; // Tipos de vino únicos (Envasado, A granel, etc.)

//   matrizPrecios: {
//     [vino: string]: {
//       [presentacion: string]: CatalogoView;
//     };
//   } = {};

//   loading = true;

//   constructor(
//     private catalogoService: CatalogoService,
//     private logger: LoggerService
//   ) {}

//   /** Detecta cambios en el @Input() proveedor */
//   ngOnChanges(changes: SimpleChanges): void {
//     if (changes['proveedor'] && this.proveedor?.idProveedor) {
//       this.logger.debug(
//         `🧩 [CatalogoListComponent] Proveedor asignado, cargando catálogo:`,
//         this.proveedor
//       );
//       this.cargarCatalogos();
//     }
//   }

//   /** Cargar catálogos del proveedor */
//   private cargarCatalogos() {
//     if (!this.proveedor?.idProveedor) {
//       this.logger.warn(
//         '⚠️ [CatalogoListComponent] No hay proveedor seleccionado.'
//       );
//       this.loading = false;
//       return;
//     }

//     this.loading = true;
//     this.logger.info(
//       `⏳ [CatalogoListComponent] Cargando catálogos del proveedor ${this.proveedor.razonSocial}...`
//     );

//     this.catalogoService
//       .filtrarCatalogos({ idProveedor: this.proveedor.idProveedor })
//       .subscribe({
//         next: (res) => {
//           if (res.success && res.data) {
//             this.catalogos = res.data as CatalogoView[];

//             this.logger.info(
//               `✅ [CatalogoListComponent] ${this.catalogos.length} catálogos cargados.`
//             );

//             // 🍷 Vinos únicos
//             this.vinos = Array.from(
//               new Set(this.catalogos.map((c) => c.nombreVino))
//             );

//             // 📦 Presentaciones únicas (USANDO `presentacion`)
//             this.presentaciones = Array.from(
//               new Set(this.catalogos.map((c) => c.presentacion))
//             );

//             // 🏷 Tipos de vino únicos (para mostrar arriba de la tabla)
//             this.tiposVino = Array.from(
//               new Set(this.catalogos.map((c) => c.tipoVino))
//             );

//             this.logger.debug(`🍷 Vinos: ${this.vinos.join(', ')}`);
//             this.logger.debug(
//               `📦 Presentaciones: ${this.presentaciones.join(', ')}`
//             );
//             this.logger.debug(`🏷 Tipos de vino: ${this.tiposVino.join(', ')}`);

//             // 🧩 Construcción de la matriz de precios
//             this.matrizPrecios = {};
//             this.vinos.forEach((vino) => {
//               this.matrizPrecios[vino] = {};
//               this.presentaciones.forEach((pres) => {
//                 const catalogo = this.catalogos.find(
//                   (c) => c.nombreVino === vino && c.presentacion === pres
//                 );
//                 if (catalogo) {
//                   this.matrizPrecios[vino][pres] = catalogo;
//                   this.logger.debug(
//                     `💲 Precio: Vino="${vino}", Presentación="${pres}", ` +
//                       `Precio=${catalogo.precioUnidad}, Tipo=${catalogo.tipoVino}`
//                   );
//                 }
//               });
//             });

//             this.logger.info(
//               '🔄 [CatalogoListComponent] Matriz de precios construida correctamente.'
//             );
//           } else {
//             this.catalogos = [];
//             this.logger.warn(
//               '⚠️ [CatalogoListComponent] No se encontraron catálogos.'
//             );
//           }

//           this.loading = false;
//         },
//         error: (err) => {
//           this.logger.error(
//             `❌ [CatalogoListComponent] Error cargando catálogos:`,
//             err
//           );
//           this.loading = false;
//         },
//       });
//   }

//   /** Cerrar modal / cancelar formulario */
//   cancelarFormulario() {
//     this.logger.debug('🚫 Cancelando formulario de catálogo...');
//     this.close.emit();
//   }
// }

import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { Proveedor } from '../../../../models/proveedor';
import { CatalogoView } from '../../../../models/views/catalogoView';
import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { LoadingSpinnerComponent } from '../../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../../shared/components/empty-results/empty-results.component';
import { CurrencyPipe, CommonModule } from '@angular/common';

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

  // Datos originales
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

  // A granel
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
            this.catalogos = res.data as CatalogoView[];

            // Separar por tipo
            this.catalogosEnvasados = this.catalogos.filter(
              (c) => c.tipoVino === 'Envasado'
            );
            this.catalogosGranel = this.catalogos.filter(
              (c) => c.tipoVino === 'A granel'
            );

            this.logger.info(
              `🍾 Envasados: ${this.catalogosEnvasados.length} | 🛢 Granel: ${this.catalogosGranel.length}`
            );

            // Construir tablas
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
          }

          this.loading = false;
        },
        error: (err) => {
          this.logger.error('❌ Error al cargar catálogos', err);
          this.loading = false;
        },
      });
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

  cancelarFormulario() {
    this.logger.debug('🚫 Cerrando vista de catálogo');
    this.close.emit();
  }
}
