import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { Compra } from '../../../models/compra';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { ProductoCarritoView } from '../../../models/dto/views/productosCarritoView';
import { compraView } from '../../../models/dto/views/compraView';

@Injectable({
  providedIn: 'root',
})
export class ComprasService {
  private baseUrl = `${environment.apiUrl}/api/compras`;

  // 🔹 Cantidad de productos en el carrito (reactivo)
  private carritoCountSubject = new BehaviorSubject<number>(0);
  carritoCount$ = this.carritoCountSubject.asObservable();

  // 🔹 Lista de productos del carrito (reactivo)
  private carritoSubject = new BehaviorSubject<ProductoCarritoView[]>([]);
  carrito$ = this.carritoSubject.asObservable();

  constructor(
    private http: HttpClient,
    private logger: LoggerService,
  ) { }

  // 🔄 INICIALIZAR CARRITO DEL USUARIO LOGUEADO
  inicializarCarrito(): void {
    this.logger.info('📦 Inicializando carrito desde backend');

    this.http
      .get<ResponseVO<ProductoCarritoView[]>>(`${this.baseUrl}/carrito`)
      .subscribe({
        next: (res) => {
          const productos = res.data ?? [];

          this.carritoSubject.next(productos);
          this.carritoCountSubject.next(productos.length);

          if (productos.length > 0) {
            this.logger.info('🛒 Carrito restaurado', productos);
          } else {
            this.logger.info('🛒 Carrito vacío');
          }
        },
        error: (err) => {
          this.logger.error('❌ Error al inicializar carrito', err);
          this.carritoSubject.next([]);
          this.carritoCountSubject.next(0);
        },
      });
  }

  /** Agregar producto al carrito */
  agregarProductoAlCarrito(compra: Compra) {
    return this.http.post<ResponseVO>(`${this.baseUrl}/carrito`, compra).pipe(
      tap((res) => {
        this.logger.info(`📥 [ComprasService] ${res.message}`);
        this.actualizarCarrito();
      }),
      catchError((err) =>
        of(
          this.buildErrorResponse(err, 'Error al agregar producto al carrito'),
        ),
      ),
    );
  }

  /** Actualizar cantidad de un producto */
  actualizarCantidadProducto(idCatalogo: number, cantidad: number) {
    const body = {
      detalles: [
        {
          idCatalogo,
          cantidad,
        },
      ],
    };

    return this.http.put<ResponseVO>(`${this.baseUrl}/carrito`, body).pipe(
      tap((res) => this.logger.info(`📥 [ComprasService] ${res.message}`)),
      catchError((err) =>
        of(
          this.buildErrorResponse(
            err,
            'Error al actualizar cantidad del producto',
          ),
        ),
      ),
    );
  }

  /** Eliminar producto del carrito */
  eliminarProductoDelCarrito(idDetCompra: number) {
    return this.http
      .delete<ResponseVO>(`${this.baseUrl}/carrito/${idDetCompra}`)
      .pipe(
        tap((res) => {
          this.logger.info(`📥 [ComprasService] ${res.message}`);
          this.actualizarCarrito();
        }),
        catchError((err) =>
          of(
            this.buildErrorResponse(
              err,
              'Error al eliminar producto del carrito',
            ),
          ),
        ),
      );
  }

  /** Refresca contador y listado del carrito */
  actualizarCarrito(): void {
    this.contarProductosCarrito().subscribe({
      next: (res) => this.carritoCountSubject.next(res.data ?? 0),
      error: () => this.carritoCountSubject.next(0),
    });

    this.listarProductosCarrito().subscribe();
  }


  /** Cambiar estado: cerrar o reconfirmar compra */
  cambiarEstadoCompra(idCompra: number, cerrada: boolean) {
    return this.http
      .patch<ResponseVO>(`${this.baseUrl}/${idCompra}/estado?cerrada=${cerrada}`, {})
      .pipe(
        tap((res) => this.logger.info(`🔄 [ComprasService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [ComprasService] cambiarEstadoCompra:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          });
        })
      );
  }

  /** Contar productos del carrito */
  private contarProductosCarrito() {
    return this.http
      .get<ResponseVO<number>>(`${this.baseUrl}/carrito/count`)
      .pipe(
        tap((res) => this.logger.info(`🧮 Productos en carrito: ${res.data}`)),
        catchError((err) => {
          this.logger.error('❌ Error contarProductosCarrito:', err);
          return of({
            success: false,
            message: 'Error al obtener cantidad del carrito',
            data: 0,
          } as ResponseVO<number>);
        }),
      );
  }

  /** Listar productos del carrito */
  listarProductosCarrito() {
    return this.http
      .get<ResponseVO<ProductoCarritoView[]>>(`${this.baseUrl}/carrito`)
      .pipe(
        map((res) => res.data ?? []),
        tap((productos) => this.carritoSubject.next(productos)),
        catchError((err) => {
          this.logger.error('❌ Error listarProductosCarrito:', err);
          this.carritoSubject.next([]);
          return of([]);
        }),
      );
  }

  /** Confirmar compra */
  confirmarCompra(payload: {
    idCompra: number;
    costoEmbalaje: number;
    costoEnvioAgencia: number;
    costoTransporte: number;
    observaciones?: string;
    metodoPago: string;
  }) {
    return this.http.post<ResponseVO>(this.baseUrl, payload).pipe(
      tap((res) => {
        this.logger.info(`🧾 [ComprasService] ${res.message}`);
        if (res.success) {
          this.actualizarCarrito(); // limpia contador y lista
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || 'Error al confirmar compra',
          data: null,
        }),
      ),
    );
  }

  /* Listar compras del usuario logueado */
  listarComprasUsuario(pagina = 1, limite = 5) {
    const params = { pagina, limite };

    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/compras-user`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error listarComprasUsuario:', err);
          return of({
            success: false,
            message: err?.error?.message || 'Error al listar compras',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<compraView[]>);
        }),
      );
  }

  /** Anular compra */
  anularCompra(idCompra: number) {
    return this.http
      .put<ResponseVO>(`${this.baseUrl}/${idCompra}/anular`, null)
      .pipe(
        tap((res) => this.logger.info(`🛑 [ComprasService] ${res.message}`)),
        catchError((err) =>
          of(this.buildErrorResponse(err, 'Error al anular la compra')),
        ),
      );
  }

  /** Revertir compra */
  revertirCompra(idCompra: number) {
    return this.http
      .put<ResponseVO>(`${this.baseUrl}/${idCompra}/revertir`, null)
      .pipe(
        tap((res) => this.logger.info(`🔄 [ComprasService] ${res.message}`)),
        catchError((err) =>
          of(this.buildErrorResponse(err, 'Error al revertir la compra')),
        ),
      );
  }

  /** Filtrar mis compras por fechas */
  filtrarMisComprasPorFechas(
    fechaInicio: string,
    fechaFin: string,
    pagina = 1,
    limite = 5,
  ) {
    const params = { fechaInicio, fechaFin, pagina, limite };

    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/user/filtrar`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error filtrarMisComprasPorFechas:', err);
          return of({
            success: false,
            message: err?.error?.message || 'Error al filtrar compras',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<compraView[]>);
        }),
      );
  }

  /** Filtrar compras por usuario y fechas */
  filtrarComprasPorUsuarioYFechas(
    idUsuario?: number,
    fechaInicio?: string,
    fechaFin?: string,
    pagina = 1,
    limite = 5,
  ) {
    const params: any = {
      pagina,
      limite,
    };

    if (idUsuario) params.idUsuario = idUsuario;
    if (fechaInicio) params.fechaInicio = fechaInicio;
    if (fechaFin) params.fechaFin = fechaFin;

    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/filtrar`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error filtrarComprasPorUsuarioYFechas:', err);

          return of({
            success: false,
            message: err?.error?.message || 'Error al filtrar compras',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<compraView[]>);
        }),
      );
  }


  /** Listar los detalles de las compras de cada usuario logueado */
  obtenerDetalleCompraUsuario(idCompra: number) {
    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/${idCompra}/detalle-user`)
      .pipe(map((res) => res.data ?? []));
  }

  /** Listar detalle de una compra (ADMIN) */
  obtenerDetalleCompraAdmin(idCompra: number) {
    return this.http
      .get<
        ResponseVO<compraView[]>
      >(`${this.baseUrl}/${idCompra}/detalle-admin`)
      .pipe(
        map((res) => res.data ?? []),

        tap((detalles) =>
          this.logger.info(
            `🧾 [ADMIN] Detalle compra ${idCompra} · Items: ${detalles.length}`,
          ),
        ),

        catchError((err) => {
          this.logger.error(
            `❌ [ADMIN] Error obtenerDetalleCompraAdmin (idCompra=${idCompra})`,
            err,
          );
          return of([]);
        }),
      );
  }

  /** Listar todas las compras confirmadas  */
  listarComprasConfirmadas(pagina = 1, limite = 5) {
    const params = {
      pagina: pagina.toString(),
      limite: limite.toString(),
    };

    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/confirmadas`, { params })
      .pipe(
        map((res) => {
          const compras = res.data ?? [];

          return {
            compras,
            total: res.totalRegistros ?? compras.length,
            totalPaginas: res.totalPaginas ?? 1,
            paginaActual: res.pagina ?? pagina,
            message: res.message,
          };
        }),
        tap((res) =>
          this.logger.info(
            `📦 Compras confirmadas · Página ${res.paginaActual}/${res.totalPaginas}`,
          ),
        ),
        catchError((err) => {
          this.logger.error('❌ Error listarComprasConfirmadas:', err);
          return of({
            compras: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: pagina,
            message: 'Error al cargar compras confirmadas',
          });
        }),
      );
  }

  /** Listar todas las compras pendientes  */
  listarComprasPendientes() {
    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/pendientes`)
      .pipe(
        map((res) => res.data ?? []),
        tap((res) => this.logger.info(`🛒 Compras pendientes: ${res.length}`)),
        catchError((err) => {
          this.logger.error('❌ Error listarComprasPendientes:', err);
          return of([]);
        }),
      );
  }

  /** Listar todas las compras anuladas  */
  listarComprasAnuladas(pagina = 1, limite = 5) {
    const params = {
      pagina: pagina.toString(),
      limite: limite.toString(),
    };

    return this.http
      .get<ResponseVO<compraView[]>>(`${this.baseUrl}/anuladas`, { params })
      .pipe(
        map((res) => {
          const compras = res.data ?? [];

          return {
            compras,
            total: res.totalRegistros ?? compras.length,
            totalPaginas: res.totalPaginas ?? 1,
            paginaActual: res.pagina ?? pagina,
            message: res.message,
          };
        }),
        tap((res) =>
          this.logger.info(
            `🛑 Compras anuladas · Página ${res.paginaActual}/${res.totalPaginas}`,
          ),
        ),
        catchError((err) => {
          this.logger.error('❌ Error listarComprasAnuladas:', err);
          return of({
            compras: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: pagina,
            message: 'Error al cargar compras anuladas',
          });
        }),
      );
  }

  // UTILIDADES
  private buildErrorResponse(err: any, defaultMessage: string): ResponseVO {
    return {
      success: false,
      message: err?.error?.message || defaultMessage,
      data: null,
    };
  }
}
