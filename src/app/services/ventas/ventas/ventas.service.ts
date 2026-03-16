import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { CarritoVentaView } from '../../../models/dto/views/CarritoVentaView';
import { Venta } from '../../../models/venta';

@Injectable({
  providedIn: 'root',
})
export class VentasService {

  private baseUrl = `${environment.apiUrl}/api/ventas`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService
  ) { }

  /** Listar carrito del usuario logueado */
  listarCarritoUsuario(): Observable<CarritoVentaView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/carrito-user`).pipe(
      map(resp => resp.data as CarritoVentaView[]),
      tap(data => this.logger.info('Carrito del usuario cargado', data)),
      catchError(err => {
        this.logger.error('Error al listar carrito del usuario', err);
        return of([]);
      })
    );
  }

  /** Listar carrito de una venta específica (admin) */
  listarCarritoVenta(idVenta: number): Observable<CarritoVentaView[]> {
    return this.http.get<ResponseVO>(`${this.baseUrl}/carrito`, {
      params: { idVenta }
    }).pipe(
      map(resp => resp.data as CarritoVentaView[]),
      tap(data => this.logger.info(`Carrito de venta ${idVenta} cargado`, data)),
      catchError(err => {
        this.logger.error(`Error al listar carrito de venta ${idVenta}`, err);
        return of([]);
      })
    );
  }

  /** Agregar producto al carrito */
  agregarProductoCarrito(venta: Venta): Observable<ResponseVO> {
    return this.http.post<ResponseVO>(`${this.baseUrl}/carrito`, venta).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info('🟢 Producto agregado al carrito', res.data);
        } else {
          this.logger.warn('⚠️ No se pudo agregar al carrito', res.message);
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || 'Error al agregar producto al carrito',
          data: null,
        })
      )
    );
  }
}