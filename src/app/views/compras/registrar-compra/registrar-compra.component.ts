import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  FormCheckComponent,
  FormCheckInputDirective,
  FormCheckLabelDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
} from '@coreui/angular';
import { LoggerService } from '../../../core/services/logger.service';
import { CategoriaCbo } from '../../../models/dropdowns/categoriaCbo';
import { ComboService } from '../../../services/combos/combo.service';
import { PresentacionChk } from '../../../models/dropdowns/presentacionChk';
import { ProveedorCbo } from '../../../models/dropdowns/ProveedorCbo';
import { VinoCompraView } from '../../../models/views/vinoCompraView';
import { FormControl } from '@angular/forms';
import { VinoService } from '../../../services/mantenedores/vino/vino.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { VinoCompraCard } from '../../../models/views/vinoCompraCard';
@Component({
  selector: 'app-registrar-compra',
  standalone: true,
  imports: [
    CommonModule,
    FormCheckComponent,
    FormCheckInputDirective,
    FormCheckLabelDirective,
    IconDirective,

    AccordionComponent,
    AccordionItemComponent,
    TemplateIdDirective,

    CardComponent,
    CardHeaderComponent,
    CardBodyComponent,

    LoadingSpinnerComponent,
    EmptyResultsComponent,
  ],
  templateUrl: './registrar-compra.component.html',
  styleUrl: './registrar-compra.component.scss',
})
export class RegistrarCompraComponent {
  // Filtros
  categorias: CategoriaCbo[] = [];
  presentaciones: PresentacionChk[] = [];
  proveedores: ProveedorCbo[] = [];

  tiposVino: string[] = [];
  origenesVino: string[] = [];

  vinosParaCompra: VinoCompraView[] = [];
  vinosCards: VinoCompraCard[] = [];

  loading = false;
  errorMessage: string | null = null;
  searchControl: FormControl = new FormControl('');

  // Inicializaciones
  ngOnInit(): void {
    this.cargarCombos();
    this.cargarVinosParaCompra();
  }

  constructor(
    private logger: LoggerService,
    private comboService: ComboService,
    private vinoService: VinoService,
  ) {}

  private cargarCombos() {
    // Cargar checkBox de categorias
    this.comboService.listarCboCategoria().subscribe({
      next: (data) => {
        this.logger.debug(
          '✅ [RegistrarCompraComponent] Categorías cargadas:',
          data,
        );
        this.categorias = data;
      },
      error: (err) => {
        this.logger.error(
          '❌ [RegistrarCompraComponent] Error cargando categorías:',
          err,
        );
        this.categorias = [];
      },
      complete: () => {
        this.logger.debug(
          '🏁 [RegistrarCompraComponent] cargarCombos finalizado',
        );
      },
    });

    // Cargar checkBox de presentaciones
    this.comboService.listarChkPresentacion().subscribe({
      next: (data) => {
        this.logger.debug(
          '✅ [RegistrarCompraComponent] Presentaciones cargadas:',
          data,
        );
        this.presentaciones = data;
      },
      error: (err) => {
        this.logger.error(
          '❌ [RegistrarCompraComponent] Error cargando presentaciones:',
          err,
        );
        this.presentaciones = [];
      },
      complete: () => {
        this.logger.debug(
          '🏁 [RegistrarCompraComponent] cargarCombos finalizado',
        );
      },
    });

    // Carcar checkBox de proveedores
    this.comboService.listarCboProveedor().subscribe({
      next: (data) => {
        this.logger.debug(
          '✅ [RegistrarCompraComponent] Proveedores cargados:',
          data,
        );
        this.proveedores = data;
      },
      error: (err) => {
        this.logger.error(
          '❌ [RegistrarCompraComponent] Error cargando proveedores:',
          err,
        );
        this.proveedores = [];
      },
      complete: () => {
        this.logger.debug(
          '🏁 [RegistrarCompraComponent] cargarCombos finalizado',
        );
      },
    });

    // Cargar checkBox de tipos de vino
    // Tipo de vino (ENUM)
    this.comboService.listarTipoVino().subscribe({
      next: (data) => {
        this.logger.debug('✅ Tipos de vino:', data);
        this.tiposVino = data;
      },
      error: (err) => {
        this.logger.error('❌ Error cargando tipos de vino:', err);
        this.tiposVino = [];
      },
    });

    // Origen de vino (ENUM)
    this.comboService.listarOrigenVino().subscribe({
      next: (data) => {
        this.logger.debug('✅ Orígenes de vino:', data);
        this.origenesVino = data;
      },
      error: (err) => {
        this.logger.error('❌ Error cargando orígenes de vino:', err);
        this.origenesVino = [];
      },
    });
  }

  cargarVinos() {
    this.vinoService.listarVinosParaCompra().subscribe({
      next: (data) => {
        this.vinosCards = this.agruparPorVino(data);
        console.log('Vinos agrupados:', this.vinosCards);
      },
      error: () => (this.loading = false),
    });
  }

  private agruparPorVino(lista: VinoCompraView[]): VinoCompraCard[] {
    const mapa = new Map<number, VinoCompraCard>();

    for (const item of lista) {
      if (!mapa.has(item.idVino)) {
        mapa.set(item.idVino, {
          idVino: item.idVino,
          nombreVino: item.nombreVino,
          categoria: item.categoria,
          razonSocial: item.razonSocial,
          tipoVino: item.tipoVino,
          origenVino: item.origenVino,
          presentaciones: [],
        });
      }

      mapa.get(item.idVino)!.presentaciones.push({
        idCatalogo: item.idCatalogo,
        idPresentacion: item.idPresentacion,
        presentacion: item.presentacion,
        precioUnidad: item.precioUnidad,
      });
    }

    return Array.from(mapa.values());
  }

  /** Listar vinos para compra */
  cargarVinosParaCompra() {
    this.loading = true;
    this.errorMessage = null;
    this.vinoService.listarVinosParaCompra().subscribe({
      next: (data: VinoCompraView[]) => {
        this.vinosParaCompra = data;
        this.loading = false;
        console.log(`✅ Se cargaron ${data.length} vinos para compra`);
      },
      error: (err) => {
        this.vinosParaCompra = [];
        this.loading = false;
        this.errorMessage =
          'No fue posible cargar la información de los vinos registrados en este momento. ' +
          'Verifica tu conexión o intenta nuevamente más tarde.';
        alert('Error al cargar vinos.');
        console.error('❌ Error al cargar vinos', err);
      },
    });
  }

  formatearEnum(valor?: string): string {
    if (!valor) return '';

    return valor
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /** Agregar vino a la lista de compras */
  private obtenerFiltrosSeleccionados(): {
    nombre?: string;
    proveedores?: string;
    categorias?: string;
    presentaciones?: string;
    tiposVino?: string;
    origenVino?: string;
  } {
    // Proveedores seleccionados
    const proveedoresSel = this.proveedores
      .filter(
        (p) =>
          (
            document.getElementById(
              'proveedor_' + p.idProveedor,
            ) as HTMLInputElement
          )?.checked,
      )
      .map((p) => p.idProveedor)
      .join(',');

    // Categorías seleccionadas
    const categoriasSel = this.categorias
      .filter(
        (c) =>
          (
            document.getElementById(
              'categoria_' + c.idCategoria,
            ) as HTMLInputElement
          )?.checked,
      )
      .map((c) => c.idCategoria)
      .join(',');

    // Presentaciones seleccionadas
    const presentacionesSel = this.presentaciones
      .filter(
        (p) =>
          (
            document.getElementById(
              'presentacion_' + p.descripcion,
            ) as HTMLInputElement
          )?.checked,
      )
      .map((p) => p.descripcion)
      .join(',');

    // Tipos de vino seleccionados
    const tiposVinoSel = this.tiposVino
      .filter(
        (t) =>
          (document.getElementById('tipo_' + t) as HTMLInputElement)?.checked,
      )
      .join(',');

    // Origenes de vino seleccionados
    const origenesSel = this.origenesVino
      .filter(
        (o) =>
          (document.getElementById('origen_' + o) as HTMLInputElement)?.checked,
      )
      .join(',');

    // Nombre de búsqueda
    const nombre = this.searchControl.value?.trim() || undefined;

    return {
      nombre,
      proveedores: proveedoresSel || undefined,
      categorias: categoriasSel || undefined,
      presentaciones: presentacionesSel || undefined,
      tiposVino: tiposVinoSel || undefined,
      origenVino: origenesSel || undefined,
    };
  }

  filtrarVinos() {
    this.loading = true;
    this.errorMessage = null;

    const filtros = this.obtenerFiltrosSeleccionados();

    this.vinoService.filtrarVinosParaCompra(filtros).subscribe({
      next: (data) => {
        this.vinosParaCompra = data;
        this.loading = false;

        if (!data.length) {
          this.errorMessage =
            'No se encontraron vinos con los criterios indicados.';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'Ocurrió un error al filtrar vinos.';
        console.error(err);
      },
    });
  }
}
