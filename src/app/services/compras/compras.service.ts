import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { Compra } from '../../models/compra';
import { ResponseVO } from '../../core/models/response-vo.model';
import { catchError, map, of, tap } from 'rxjs';
import { ProductoCarritoView } from '../../models/views/productosCarritoView';

@Injectable({
  providedIn: 'root',
})
export class ComprasService {
  private baseUrl = `${environment.apiUrl}/api/compras`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService,
  ) {}

  /** 🛒 Agregar producto al carrito */
  agregarProductoAlCarrito(compra: Compra) {
    return this.http.post<ResponseVO>(`${this.baseUrl}/carrito`, compra).pipe(
      tap((res) => this.logger.info(`📥 [ComprasService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error agregarProductoAlCarrito:', err);
        return of(
          this.buildErrorResponse(err, 'Error al agregar producto al carrito'),
        );
      }),
    );
  }

  /** 🔄 Actualizar cantidad de producto en el carrito */
  actualizarCantidadProducto(compra: Compra) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/carrito`, compra).pipe(
      tap((res) => this.logger.info(`📥 [ComprasService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error actualizarCantidadProducto:', err);
        return of(
          this.buildErrorResponse(
            err,
            'Error al actualizar cantidad del producto',
          ),
        );
      }),
    );
  }

  /** ❌ Eliminar producto del carrito */
  eliminarProductoDelCarrito(idDetCompra: number) {
    return this.http
      .delete<ResponseVO>(`${this.baseUrl}/carrito/${idDetCompra}`)
      .pipe(
        tap((res) => this.logger.info(`📥 [ComprasService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error eliminarProductoDelCarrito:', err);
          return of(
            this.buildErrorResponse(
              err,
              'Error al eliminar producto del carrito',
            ),
          );
        }),
      );
  }

  // 🔢 Contar productos en el carrito
  contarProductosCarrito() {
    return this.http
      .get<ResponseVO<number>>(`${this.baseUrl}/carrito/count`)
      .pipe(
        tap((res) => this.logger.info(`🧮 Productos en carrito: ${res.data}`)),
        catchError((err) => {
          this.logger.error('❌ Error contarProductosCarrito:', err);
          return of({
            success: false,
            message: 'Error al obtener cantidad de productos en el carrito',
            data: 0,
          } as ResponseVO<number>);
        }),
      );
  }

  /** Listar productos en el carrito */
  listarProductosCarrito() {
    return this.http
      .get<ResponseVO<ProductoCarritoView[]>>(`${this.baseUrl}/carrito`)
      .pipe(
        map((res) => res.data as ProductoCarritoView[]),
        catchError((err) => {
          this.logger.error('❌ Error listarProductosCarrito:', err);
          return of([]);
        }),
      );
  }

  /** ✅ Confirmar compra (cuando actives el endpoint) */
  confirmarCompra(compra: Compra) {
    return this.http.post<ResponseVO>(this.baseUrl, compra);
  }

  /** Helper privado */
  private buildErrorResponse(err: any, defaultMessage: string): ResponseVO {
    return {
      success: false,
      message: err.error?.message || defaultMessage,
      data: null,
    };
  }
}
