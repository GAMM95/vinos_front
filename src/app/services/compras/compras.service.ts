import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { Compra } from '../../models/compra';
import { ResponseVO } from '../../core/models/response-vo.model';
import { BehaviorSubject, catchError, map, of, tap } from 'rxjs';
import { ProductoCarritoView } from '../../models/views/productosCarritoView';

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
  ) {}

  // =========================================================
  // 🔄 INICIALIZAR CARRITO DEL USUARIO LOGUEADO
  // =========================================================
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

  // =========================================================
  // 🛒 OPERACIONES DEL CARRITO
  // =========================================================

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
  actualizarCantidadProducto(compra: Compra) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/carrito`, compra).pipe(
      tap((res) => {
        this.logger.info(`📥 [ComprasService] ${res.message}`);
        this.actualizarCarrito();
      }),
      catchError((err) =>
        of(
          this.buildErrorResponse(
            err,
            'Error al actualizar producto del carrito',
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

  // =========================================================
  // 🔢 CONTADOR Y LISTADO (SIN PARÁMETROS)
  // =========================================================

  /** Refresca contador y listado del carrito */
  actualizarCarrito(): void {
    this.contarProductosCarrito().subscribe({
      next: (res) => this.carritoCountSubject.next(res.data ?? 0),
      error: () => this.carritoCountSubject.next(0),
    });

    this.listarProductosCarrito().subscribe();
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

  // =========================================================
  // ✅ COMPRA
  // =========================================================

  /** Confirmar compra */
  confirmarCompra(compra: Compra) {
    return this.http
      .post<ResponseVO>(this.baseUrl, compra)
      .pipe(
        tap((res) => this.logger.info(`🧾 Compra confirmada: ${res.message}`)),
      );
  }

  // =========================================================
  // 🧰 UTILIDADES
  // =========================================================

  private buildErrorResponse(err: any, defaultMessage: string): ResponseVO {
    return {
      success: false,
      message: err?.error?.message || defaultMessage,
      data: null,
    };
  }
}
