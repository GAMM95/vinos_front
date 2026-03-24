import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient, HttpParams } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { CarritoVentaView } from '../../../models/dto/views/CarritoVentaView';
import { Venta } from '../../../models/venta';
import { VentasView } from '../../../models/dto/views/VentasView';
import { DetalleVentaView } from '../../../models/dto/views/DetalleVentaView';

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

  /** Eliminar producto del carrito */
  retirarProductoCarrito(idVenta: number, idVino: number): Observable<ResponseVO> {
    const params = new HttpParams()
      .set('idVenta', idVenta)
      .set('idVino', idVino);
    return this.http.delete<ResponseVO>(`${this.baseUrl}/carrito`, { params }).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info(`🗑️ Producto eliminado del carrito (venta ${idVenta}, vino ${idVino})`);
        } else {
          this.logger.warn(`⚠️ No se pudo eliminar el producto`, res.message);
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || 'Error al eliminar producto del carrito',
          data: null,
        })
      )
    );
  }

  /** Confirmar la venta (checkout) */
  confirmarVenta(idVenta: number, metodoPago: string): Observable<ResponseVO> {
    const params = new HttpParams()
      .set('idVenta', idVenta)
      .set('metodoPago', metodoPago);

    return this.http.post<ResponseVO>(
      `${this.baseUrl}/confirmar`,
      null, // 🔥 importante: SIN body
      { params }
    ).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info(`✅ Venta ${idVenta} confirmada`, res);
        } else {
          this.logger.warn(`⚠️ No se pudo confirmar la venta ${idVenta}`, res.message);
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || `Error al confirmar la venta ${idVenta}`,
          data: null,
        })
      )
    );
  }

  /** Anular venta  */
  anularVenta(idVenta: number) {
    const params = new HttpParams().set('idVenta', idVenta);

    return this.http.post<ResponseVO>(`${this.baseUrl}/anular`, null, { params })
      .pipe(
        tap(res => this.logger.info(`🛑 [VentasService] ${res.message}`)),
        catchError(err => of({
          success: false,
          message: err?.error?.message || `Error al anular la venta ${idVenta}`,
          data: null,
        })),
      );
  }

  /** Listar ventas del usuario logueado */
  listarVentasUsuario(pagina = 1, limite = 5) {
    const params = { pagina, limite };

    return this.http
      .get<ResponseVO<VentasView[]>>(`${this.baseUrl}/ventas-user`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error listarVentasUsuario:', err);
          return of({
            success: false,
            message: err?.error?.message || 'Error al listar ventas',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<VentasView[]>);
        }),
      );
  }


  listarVentas(options?: {
    pagina?: number;
    limite?: number;
    admin?: boolean;
  }): Observable<ResponseVO> {

    const params = new HttpParams()
      .set('pagina', options?.pagina ?? 1)
      .set('limite', options?.limite ?? 5);

    const endpoint = options?.admin
      ? `${this.baseUrl}/total-ventas`
      : `${this.baseUrl}/ventas-user`;

    return this.http.get<ResponseVO>(endpoint, { params }).pipe(
      tap((res) => {
        if (res.success) {
          this.logger.info('📊 Ventas cargadas', res.data);
        } else {
          this.logger.warn('⚠️ Error en ventas', res.message);
        }
      }),
      catchError((err) =>
        of({
          success: false,
          message: err?.error?.message || 'Error al listar ventas',
          data: [],
        })
      )
    );
  }

  /** Listar detalle de una venta */
  listarDetalleVenta(idVenta: number): Observable<DetalleVentaView[]> {
    const params = new HttpParams().set('idVenta', idVenta);

    return this.http
      .get<ResponseVO<DetalleVentaView[]>>(`${this.baseUrl}/detalle-venta`, { params })
      .pipe(
        map(res => res.data ?? []), // 🔥 clave
        tap((data) => {
          this.logger.info('🛒 Detalle de venta cargado', data);
        }),
        catchError((err) => {
          this.logger.error('❌ Error al listar detalle de venta', err);
          return of([]);
        })
      );
  }

  /** Filtrar  mis ventas por fechas */
  filtrarMisVentasPorFechas(
    fechaInicio: string,
    fechaFin: string,
    pagina = 1,
    limite = 5,
  ) {
    const params = { fechaInicio, fechaFin, pagina, limite };

    return this.http
      .get<ResponseVO<VentasView[]>>(`${this.baseUrl}/mis-ventas/filtro`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error filtrarMisVentasPorFechas:', err);
          return of({
            success: false,
            message: err?.error?.message || 'Error al filtrar ventas',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<VentasView[]>);
        }),
      );
  }

  /** Filtrar ventas por usuario y fechas */
  filtrarVentasPorUsuarioYFechas(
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
      .get<ResponseVO<VentasView[]>>(`${this.baseUrl}/filtro`, { params })
      .pipe(
        catchError((err) => {
          this.logger.error('❌ Error filtrarVentasPorUsuarioYFechas:', err);

          return of({
            success: false,
            message: err?.error?.message || 'Error al filtrar ventas',
            data: [],
            pagina,
            limite,
            totalPaginas: 1,
            totalRegistros: 0,
          } as ResponseVO<VentasView[]>);
        }),
      );
  }

}