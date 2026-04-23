import { Component, inject, OnInit, Type, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IconDirective } from '@coreui/icons-angular';
import {
  BadgeComponent,
  FormCheckComponent,
  FormCheckInputDirective,
  FormCheckLabelDirective,
  AccordionComponent,
  AccordionItemComponent,
  TemplateIdDirective,
  CardComponent,
  CardHeaderComponent,
  CardBodyComponent,
  TooltipDirective,
  ModalBodyComponent,
  ModalComponent,
  ModalFooterComponent,
  ModalHeaderComponent,
  ModalTitleDirective,
  ButtonDirective,
} from '@coreui/angular';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { LoggerService } from '../../../core/services/logger.service';
import { ComboService } from '../../../services/combos/combo.service';
import { VinoService } from '../../../services/mantenedores/vino/vino.service';

import { CategoriaCbo } from '../../../models/dto/dropdowns/categoriaCbo';
import { PresentacionChk } from '../../../models/dto/dropdowns/presentacionChk';
import { ProveedorCbo } from '../../../models/dto/dropdowns/ProveedorCbo';
import { VinoCompraView } from '../../../models/dto/views/vinoCompraView';
import { TipoVino } from '../../../models/enum/tipoVino';
import { OrigenVino } from '../../../models/enum/origenVino';

import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyResultsComponent } from '../../../shared/components/empty-results/empty-results.component';
import { AppPaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { debounceTime, distinctUntilChanged, map, Observable, startWith, switchMap } from 'rxjs';
import { Router } from '@angular/router';
import { CarritoFormComponent } from './carrito-form/carrito-form.component';
import { NotificationService } from '../../../core/services/notification/notification.service';
import { ComprasService } from '../../../services/logistica/compras/compras.service';
import { WebsocketService } from '../../../core/services/websocket/websotcket.service';
import { PresentacionCbo } from '../../../models/dto/dropdowns/presentacionCbo';

@Component({
  selector: 'app-registrar-compra',
  standalone: true,
  imports: [
    BadgeComponent,
    CommonModule,
    ReactiveFormsModule,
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
    AppPaginationComponent,
    TooltipDirective,
    CarritoFormComponent,

    ModalBodyComponent,
    ModalComponent,
    ModalFooterComponent,
    ModalHeaderComponent,
    ModalTitleDirective,
    ButtonDirective,
  ],
  templateUrl: './registrar-compra.component.html',
  styleUrl: './registrar-compra.component.scss',
})
export class RegistrarCompraComponent implements OnInit {
  // Datos
  categorias: CategoriaCbo[] = [];
  presentaciones: PresentacionCbo[] = [];
  proveedores: ProveedorCbo[] = [];
  tiposVino: TipoVino[] = [];
  origenesVino: OrigenVino[] = [];

  // Filtros
  categoriasSeleccionadas = new Set<number>();
  presentacionesSeleccionadas = new Set<number>();
  proveedoresSeleccionados = new Set<number>();
  tiposVinoSeleccionados = new Set<TipoVino>();
  origenesVinoSeleccionados = new Set<OrigenVino>();
  searchControl: FormControl = new FormControl('');

  // Resultados
  vinosParaCompra: VinoCompraView[] = [];

  loading = false;
  errorMessage: string | null = null;
  cantidadCarrito = 0;

  // Paginación
  paginaActual = 1;
  totalPaginas = 1;
  totalRegistros = 0;
  limite = 9;
  maxPaginasVisibles = 3;

  // Modales
  catalogoSeleccionado: VinoCompraView | null = null;
  modalCarritoVisible = false;
  modalCarritoTitle = '';
  modalContent!: Type<any>;
  modalInputs: any = {};

  @ViewChild(CarritoFormComponent)
  carritoFormComponent!: CarritoFormComponent;

  private websocketService = inject(WebsocketService);
  private refresh$ = new Observable<void>;

  constructor(
    private logger: LoggerService,
    private comboService: ComboService,
    private vinoService: VinoService,
    private router: Router,
    private compraService: ComprasService,
  ) {
    this.websocketService.connect();
    this.refresh$ = this.websocketService.compras$.pipe(
      map(() => void 0)
    );
  }

  ngOnInit(): void {
    this.cargarFiltros();
    // this.cargarVinosParaCompraPaginado();
    this.initStreams();
    this.suscribirseCarrito();

    // Auto-filtrado al escribir
    this.searchControl.valueChanges
      .pipe(debounceTime(400), distinctUntilChanged())
      .subscribe((value) => {
        this.logger.info('⌨️ Cambio en buscador:', value);
        this.logEstadoFiltros('searchControl');
        this.filtrar();
      });
  }

  /** Suscribirse a cambios en carrito en tiempo real */
  private suscribirseCarrito() {
    this.compraService.carritoCount$.subscribe((count) => {
      this.cantidadCarrito = count;
    });
  }


  private initStreams(): void {
    this.logger.info('📡 Suscribiendo streams de compras');
    this.refresh$.pipe(
      startWith(void 0),
      switchMap(() => {
        this.loading = true;
        const filtros = this.construirFiltros();

        const hayFiltros =
          filtros.nombre ||
          filtros.categorias ||
          filtros.presentaciones ||
          filtros.proveedores ||
          filtros.tiposVino ||
          filtros.origenVino;

        if (!hayFiltros) {
          return this.vinoService.listarVinosParaCompraPaginados(this.paginaActual, this.limite);
        }

        return this.vinoService.filtrarVinosParaCompraPaginados(filtros, this.paginaActual, this.limite);
      }),
    ).subscribe({
      next: (res) => {
        this.vinosParaCompra = res.items;
        this.totalPaginas = res.totalPaginas;
        this.totalRegistros = res.total;
        this.paginaActual = res.paginaActual;
        this.loading = false;

        this.logger.info(
          `✅ Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} resultados filtrados`,
        );
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('❌ Error al filtrar vinos para compra', err);
      },
    });

    // Log WebSocket
    this.websocketService.mercaderia$.subscribe(() => {
      this.logger.info('🔄 Evento mercadería recibido → refrescando datos');
    });
  }
  
  /** Log estado de filtros */
  private logEstadoFiltros(origen: string) {
    const estado = {
      nombre: this.searchControl.value,
      categorias: Array.from(this.categoriasSeleccionadas),
      presentaciones: Array.from(this.presentacionesSeleccionadas),
      proveedores: Array.from(this.proveedoresSeleccionados),
      tiposVino: Array.from(this.tiposVinoSeleccionados),
      origenVino: Array.from(this.origenesVinoSeleccionados),
    };

    this.logger.debug(`🧩 Estado actual de filtros (${origen})`, estado);
  }

  /** Cargar filtros */
  private cargarFiltros() {
    this.comboService
      .listarCboCategoria()
      .subscribe({ next: (data) => (this.categorias = data) });
    this.comboService
      .listarCboPresentacion()
      .subscribe({ next: (data) => (this.presentaciones = data) });
    this.comboService
      .listarCboProveedor()
      .subscribe({ next: (data) => (this.proveedores = data) });

    this.tiposVino = Object.values(TipoVino);
    this.origenesVino = Object.values(OrigenVino);
  }

  /** Listar vinos para compra paginado */
  public cargarVinosParaCompraPaginado(): void {
    this.loading = true;
    this.logger.info(`📄 Cargando página ${this.paginaActual}`);
    console.table(this.paginaActual);
    this.vinoService
      .listarVinosParaCompraPaginados(this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.vinosParaCompra = res.items;
          this.totalPaginas = res.totalPaginas;
          this.totalRegistros = res.total;
          this.paginaActual = res.paginaActual;
          this.loading = false;

          this.logger.info('✅ Página cargada correctamente', res);
        },
        error: (err) => {
          this.vinosParaCompra = [];
          this.loading = false;
          this.logger.error('❌ Error paginación compra', err);
        },
      });
  }

  /** metodo para filtrar con paginación */
  filtrar() {
    const filtros = this.construirFiltros();

    const hayFiltros =
      filtros.nombre ||
      filtros.categorias ||
      filtros.presentaciones ||
      filtros.proveedores ||
      filtros.tiposVino ||
      filtros.origenVino;

    this.logger.info('🚀 Ejecutando filtro con:', filtros);
    this.logger.info('🧠 ¿Hay filtros activos?', !!hayFiltros);

    this.loading = true;

    // 🔁 Si no hay filtros, volvemos a la lista original paginada
    if (!hayFiltros) {
      this.paginaActual = 1;
      this.cargarVinosParaCompraPaginado();
      return;
    }

    // 🔍 Si hay filtros, usamos el método paginado de filtrado
    this.vinoService
      .filtrarVinosParaCompraPaginados(filtros, this.paginaActual, this.limite)
      .subscribe({
        next: (res) => {
          this.vinosParaCompra = res.items;
          this.totalPaginas = res.totalPaginas;
          this.totalRegistros = res.total;
          this.paginaActual = res.paginaActual;
          this.loading = false;

          this.logger.info(
            `✅ Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} resultados filtrados`,
          );
        },
        error: (err) => {
          this.vinosParaCompra = [];
          this.loading = false;
          this.logger.error('❌ Error filtrando vinos para compra', err);
        },
      });
  }

  /** Construir filtros para enviar al backend */
  private construirFiltros() {
    const filtros = {
      nombre: this.searchControl.value?.trim(),
      categorias: Array.from(this.categoriasSeleccionadas).join(','),
      presentaciones: Array.from(this.presentacionesSeleccionadas).join(','),
      proveedores: Array.from(this.proveedoresSeleccionados).join(','),
      tiposVino: Array.from(this.tiposVinoSeleccionados)
        .map((t) => this.mapTipoVinoParaBackend(t))
        .join(','),
      origenVino: Array.from(this.origenesVinoSeleccionados)
        .map((o) => this.mapOrigenVinoParaBackend(o))
        .join(','),
    };

    return {
      nombre: filtros.nombre || undefined,
      categorias: filtros.categorias || undefined,
      presentaciones: filtros.presentaciones || undefined,
      proveedores: filtros.proveedores || undefined,
      tiposVino: filtros.tiposVino || undefined,
      origenVino: filtros.origenVino || undefined,
    };
  }

  /** Cambiar página */
  cambiarPagina(pagina: number) {
    this.logger.info(`➡️ Cambio de página: ${pagina}`);
    this.paginaActual = pagina;

    const filtros = this.construirFiltros();
    const hayFiltros =
      filtros.nombre ||
      filtros.categorias ||
      filtros.presentaciones ||
      filtros.proveedores ||
      filtros.tiposVino ||
      filtros.origenVino;

    if (hayFiltros) {
      // Paginar resultados filtrados
      this.filtrar();
    } else {
      // Paginar lista completa
      this.cargarVinosParaCompraPaginado();
    }
  }

  /** Filtros de checkbox */
  toggleCategoria(id: number, checked: boolean) {
    checked
      ? this.categoriasSeleccionadas.add(id)
      : this.categoriasSeleccionadas.delete(id);

    this.logEstadoFiltros('categorias');
    this.filtrar();
  }

  togglePresentacion(id: number, checked: boolean) {
    checked
      ? this.presentacionesSeleccionadas.add(id)
      : this.presentacionesSeleccionadas.delete(id);

    this.logEstadoFiltros('presentaciones');
    this.filtrar();
  }

  toggleProveedor(id: number, checked: boolean) {
    checked
      ? this.proveedoresSeleccionados.add(id)
      : this.proveedoresSeleccionados.delete(id);

    this.logEstadoFiltros('proveedores');
    this.filtrar();
  }

  toggleTipoVino(tipo: TipoVino, checked: boolean) {
    checked
      ? this.tiposVinoSeleccionados.add(tipo)
      : this.tiposVinoSeleccionados.delete(tipo);

    this.logEstadoFiltros('tiposVino');
    this.filtrar();
  }

  toggleOrigenVino(origen: OrigenVino, checked: boolean) {
    checked
      ? this.origenesVinoSeleccionados.add(origen)
      : this.origenesVinoSeleccionados.delete(origen);

    this.logEstadoFiltros('origenVino');
    this.filtrar();
  }

  // Mapper para enviar al backend
  private mapTipoVinoParaBackend(tipo: TipoVino): string {
    const map: Record<TipoVino, string> = {
      [TipoVino.A_GRANEL]: 'A Granel',
      [TipoVino.ENVASADO]: 'Envasado',
    };

    return map[tipo];
  }

  private mapOrigenVinoParaBackend(origen: OrigenVino): string {
    const map: Record<OrigenVino, string> = {
      [OrigenVino.CASCAS]: 'Cascas',
      [OrigenVino.ICA]: 'Ica',
    };
    return map[origen];
  }

  /** Limpiar filtros */
  limpiarFiltros() {
    this.logger.info('🧹 Limpiando filtros');

    this.searchControl.setValue('');

    this.categoriasSeleccionadas.clear();
    this.presentacionesSeleccionadas.clear();
    this.proveedoresSeleccionados.clear();
    this.tiposVinoSeleccionados.clear();
    this.origenesVinoSeleccionados.clear();

    this.logEstadoFiltros('limpiarFiltros');

    this.paginaActual = 1;
    this.cargarVinosParaCompraPaginado();
  }

  /** Formatear enum */
  formatearEnum(valor?: string): string {
    if (!valor) return '';

    return valor
      .toLowerCase()
      .replace(/_/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  /** Ir al carrito de compra */
  irAlCarrito() {
    this.logger.info('🚚 Ir al carrito de compra');
    this.router.navigate(['/compras/carrito-compra']);
  }

  cantidadesSeleccionadas: Record<number, number> = {};

  /** Abrir modal de carrito de compra */
  mostrarModalCarrito(vino: VinoCompraView) {
    this.logger.info('🛒 Mostrando modal de carrito de compra', vino);
    this.catalogoSeleccionado = vino || null;
    this.modalCarritoTitle = 'Agregar al carrito';
    this.modalCarritoVisible = true;
  }

  /** Cerrar modal de carrito de compra */
  cerrarModalCarrito() {
    this.logger.info('❌ Cerrando modal de carrito de compra');
    this.modalCarritoVisible = false;
    this.catalogoSeleccionado = null;
  }

  onCarritoActualizado(): void {
    this.logger.info('🔄 Carrito actualizado');
    this.compraService.actualizarCarrito();
  }

  /** Cargar cantidad de productos en el carrito */
  private cargarCantidadCarrito(): void {
    this.compraService.actualizarCarrito();
  }
}
