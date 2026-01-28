import {
  Component,
  Input,
  OnChanges,
  Output,
  EventEmitter,
  OnInit,
} from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  FormModule,
  ButtonModule,
  PaginationComponent,
  PageItemDirective,
  PageLinkDirective,
  PaginationModule,
} from '@coreui/angular';
import { IconDirective } from '@coreui/icons-angular';
import { CommonModule } from '@angular/common';
import { CatalogoService } from '../../../../services/mantenedores/catalogo/catalogo.service';
import { ComboService } from '../../../../services/combos/combo.service';
import { LoggerService } from '../../../../core/services/logger.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Catalogo } from '../../../../models/catalogo';
import { Proveedor } from '../../../../models/proveedor';
import { VinoCbo } from '../../../../models/dropdowns/vinoCbo';
import { PresentacionCbo } from '../../../../models/dropdowns/presentacionCbo';
import { TipoVino } from '../../../../models/enum/tipoVino';
import { CatalogoView } from '../../../../models/views/catalogoView';

@Component({
  selector: 'app-catalogo-form',
  standalone: true,
  imports: [
    IconDirective,
    ReactiveFormsModule,
    FormModule,
    ButtonModule,
    CommonModule,
    PaginationComponent,
    PageItemDirective,
    PageLinkDirective,
    PaginationModule,
    ConfirmDialogComponent,
  ],
  templateUrl: './catalogo-form.component.html',
  styleUrl: './catalogo-form.component.scss',
})
export class CatalogoFormComponent implements OnInit, OnChanges {
  @Input() proveedor: Proveedor | null = null;
  @Input() catalogo: CatalogoView | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() refresh = new EventEmitter<void>();
  @Output() selectCatalogo = new EventEmitter<CatalogoView>();

  searchControl = new FormControl('');
  catalogoEncontrado: CatalogoView | null = null;

  modo: 'crear' | 'editar' = 'crear';

  // Paginación por proveedor
  catalogosProveedorMap: { [idProveedor: number]: any } = {};
  limite = 5;
  maxPaginasVisibles = 2;

  tiposVino = Object.values(TipoVino);
  vinos: VinoCbo[] = [];
  presentaciones: PresentacionCbo[] = [];

  // Estado del componente confirm dialog
  mostrarConfirmEliminar = false;
  catalogoAEliminar: CatalogoView | null = null;
  loadingEliminar = false; // Indica si se está eliminando un vino

  form: FormGroup = new FormGroup({
    idCatalogo: new FormControl<number | null>(null),
    idProveedor: new FormControl<number | null>(null, Validators.required),
    idVino: new FormControl<number | null>(null, Validators.required),
    idPresentacion: new FormControl<number | null>(null, Validators.required),
    precioUnidad: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(0),
    ]),
    tipoVino: new FormControl<TipoVino | null>(null, Validators.required),
  });

  constructor(
    private catalogoService: CatalogoService,
    private comboService: ComboService,
    private logger: LoggerService,
  ) {}

  ngOnInit(): void {
    this.cargarCombos();
  }

  ngOnChanges(): void {
    this.logger.debug('🔄 ngOnChanges ejecutado', {
      proveedor: this.proveedor,
      catalogo: this.catalogo,
    });

    if (this.proveedor?.idProveedor) {
      this.logger.info(
        `🆕 Modo CREAR activado para proveedor ID: ${this.proveedor.idProveedor}`,
      );
      this.modo = 'crear';
      this.form.reset({
        idCatalogo: null,
        idProveedor: this.proveedor.idProveedor,
        idVino: null,
        idPresentacion: null,
        precioUnidad: null,
        tipoVino: null,
      });

      // Cargar catálogos de este proveedor
      this.cargarCatalogosProveedor(this.proveedor.idProveedor, 1);
      return;
    }

    if (this.catalogo?.idCatalogo) {
      this.logger.info(
        `✏️ Modo EDITAR activado para catálogo ID: ${this.catalogo.idCatalogo}`,
      );
      this.modo = 'editar';
      const tipoNormalizado = this.mapTipoVinoBackend(this.catalogo.tipoVino);
      this.form.reset({
        idCatalogo: this.catalogo.idCatalogo,
        idProveedor: this.catalogo.idProveedor,
        idVino: this.catalogo.idVino,
        idPresentacion: this.catalogo.idPresentacion,
        precioUnidad: this.catalogo.precioUnidad,
        tipoVino: tipoNormalizado,
      });

      // Cargar catálogos del proveedor también al editar
      if (this.catalogo.idProveedor) {
        this.cargarCatalogosProveedor(this.catalogo.idProveedor, 1);
      }
      return;
    }

    this.limpiarFormulario();
  }

  seleccionarCatalogo(cat: CatalogoView): void {
    this.selectCatalogo.emit(cat);
  }

  llenarFormulario(cat: CatalogoView): void {
    this.catalogo = cat;
    this.modo = 'editar';

    this.form.reset({
      idCatalogo: cat.idCatalogo,
      idProveedor: cat.idProveedor,
      idVino: cat.idVino,
      idPresentacion: cat.idPresentacion,
      precioUnidad: cat.precioUnidad,
      tipoVino: this.mapTipoVinoBackend(cat.tipoVino),
    });
  }

  public mapTipoVinoBackend(tipo: string): TipoVino {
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

  private cargarCombos(): void {
    this.logger.info('📥 Cargando combos de vinos y presentaciones');

    this.comboService.listarCboVino().subscribe({
      next: (data: VinoCbo[]) => {
        this.vinos = data;
        this.logger.info(`🍷 Combos de vinos cargados: ${data.length}`);
      },
      error: (err) =>
        this.logger.error('❌ Error al cargar combo de vinos', err),
    });

    this.comboService.listarCboPresentacion().subscribe({
      next: (data: PresentacionCbo[]) => {
        this.presentaciones = data;
        this.logger.info(
          `📦 Combos de presentaciones cargados: ${data.length}`,
        );
      },
      error: (err) =>
        this.logger.error('❌ Error al cargar combo de presentaciones', err),
    });
  }

  /** Cargar catálogos paginados por proveedor */
  public cargarCatalogosProveedor(
    idProveedor: number,
    pagina: number = 1,
  ): void {
    if (!this.catalogosProveedorMap[idProveedor]) {
      this.catalogosProveedorMap[idProveedor] = {
        items: [],
        paginaActual: 1,
        totalPaginas: 1,
        totalRegistros: 0,
        loading: false,
        limite: this.limite,
      };
    }

    const estado = this.catalogosProveedorMap[idProveedor];
    estado.loading = true;

    this.catalogoService
      .listarCatalogosPaginados(idProveedor, pagina, estado.limite)
      .subscribe({
        next: (res) => {
          estado.items = res.items || [];
          estado.totalRegistros = res.total || 0;
          estado.totalPaginas = Math.ceil(
            estado.totalRegistros / estado.limite,
          );
          estado.paginaActual = pagina;
          estado.loading = false;

          this.logger.info(
            `📄 Catálogos cargados para proveedor ${idProveedor}: ${estado.items.length} / ${estado.totalRegistros}`,
          );
        },
        error: (err) => {
          estado.items = [];
          estado.totalRegistros = 0;
          estado.totalPaginas = 1;
          estado.paginaActual = 1;
          estado.loading = false;
          this.logger.error(
            `❌ Error al cargar catálogos proveedor ${idProveedor}`,
            err,
          );
        },
      });
  }

  cambiarPagina(idProveedor: number, pagina: number) {
    const estado = this.catalogosProveedorMap[idProveedor];
    if (!estado || pagina < 1 || pagina > estado.totalPaginas) return;
    this.cargarCatalogosProveedor(idProveedor, pagina);
  }

  siguientePagina(idProveedor: number) {
    const estado = this.catalogosProveedorMap[idProveedor];
    if (!estado || estado.paginaActual >= estado.totalPaginas) return;
    this.cargarCatalogosProveedor(idProveedor, estado.paginaActual + 1);
  }

  paginaAnterior(idProveedor: number) {
    const estado = this.catalogosProveedorMap[idProveedor];
    if (!estado || estado.paginaActual <= 1) return;
    this.cargarCatalogosProveedor(idProveedor, estado.paginaActual - 1);
  }

  guardarCatalogo(): void {
    this.form.markAllAsTouched();

    if (this.form.invalid) {
      alert('Complete todos los campos requeridos.');
      this.logger.warn('⚠️ Formulario inválido', this.form.value);
      return;
    }

    const f = this.form.value;
    const catalogo: Catalogo = {
      idCatalogo: f.idCatalogo ?? undefined,
      idProveedor: f.idProveedor!,
      idVino: f.idVino!,
      idPresentacion: f.idPresentacion!,
      precioUnidad: f.precioUnidad!,
      tipoVino: f.tipoVino!,
    };

    this.logger.info(
      `📦 Enviando catálogo en modo ${this.modo.toUpperCase()}`,
      catalogo,
    );

    const request$ =
      this.modo === 'crear'
        ? this.catalogoService.registrarCatalogo(catalogo)
        : this.catalogoService.actualizarCatalogo(catalogo);

    request$.subscribe({
      next: (res) => {
        alert(res.message);
        this.logger.info(`✅ Resultado ${this.modo}:`, res);
        if (res.success) {
          this.refresh.emit();
          // this.close.emit();
          this.limpiarFormulario();
        }
      },
      error: (err) => {
        alert(err.error?.message || 'Error inesperado');
        this.logger.error(`❌ Error al ${this.modo} catálogo`, err);
      },
    });
  }

  cancelarFormulario(): void {
    this.close.emit();
    this.limpiarFormulario();
  }

  private limpiarFormulario(): void {
    this.form.reset({
      idCatalogo: null,
      idProveedor: this.proveedor?.idProveedor ?? null,
      idVino: null,
      idPresentacion: null,
      precioUnidad: null,
      tipoVino: null,
    });
    this.modo = 'crear';
    this.catalogo = null;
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

  /** Mostrar dialogo de confirmación para eliminar vino */
  mostrarConfirmacionEliminar(catalogo: CatalogoView) {
    this.logger.debug(
      '🧨 Solicitud de eliminación:',
      catalogo.idCatalogo,
      catalogo.nombreVino,
    );
    // Fuerza cambio de estado siempre
    this.resetConfirmEliminar();
    setTimeout(() => {
      this.catalogoAEliminar = catalogo;
      this.mostrarConfirmEliminar = true;
    });
  }

  /** Resetear confirmacion de eliminar vino */
  resetConfirmEliminar(): void {
    this.logger.debug('🔁 Reset confirm dialog');
    this.mostrarConfirmEliminar = false;
    this.catalogoAEliminar = null;
    this.loadingEliminar = false;
  }

  /** Eliminar vino */
  confirmarEliminarCatalogo(): void {
    if (!this.catalogoAEliminar) return;

    this.loadingEliminar = true;

    // this.catalogoService.elimin(this.vinoAEliminar.idVino).subscribe({
    //   next: (res) => {
    //     if (res?.success) {
    //       this.resetConfirmEliminar();
    //       this.cargarVinos();
    //     } else {
    //       this.loadingEliminar = false;
    //       alert(res?.message || 'No se pudo eliminar el vino');
    //     }
    //   },
    //   error: (err) => {
    //     console.error('❌ Error al eliminar vino', err);
    //     this.resetConfirmEliminar();
    //     alert(err.error?.message || 'Error inesperado al eliminar');
    //   },
    // });
  }

  getPaginasVisibles(idProveedor: number): (number | string)[] {
    const estado = this.catalogosProveedorMap[idProveedor];
    if (!estado) return [];

    const total = estado.totalPaginas;
    const actual = estado.paginaActual;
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

    for (let i = inicio; i <= fin; i++) {
      paginas.push(i);
    }

    if (fin < total - 1) paginas.push('...');

    paginas.push(total);

    return paginas;
  }
}
