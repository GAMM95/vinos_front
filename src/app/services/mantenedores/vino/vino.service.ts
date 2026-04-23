import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { Vino } from '../../../models/vino';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { VinoView } from '../../../models/dto/views/vinoView';
import { VinoCompraView } from '../../../models/dto/views/vinoCompraView';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class VinoService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  // ─── Consultas ────────────────────────────────────────────────────────────
  /** Listar todos los vinos */
  listarVinos() {
    return this.http.get<ResponseVO<VinoView[]>>(API.vinos.base())
      .pipe(
        map((res) => res.data as VinoView[]),
        catchError((err) => {
          this.logger.error('❌  [VinoService] listarVinos:', err);
          return throwError(() => err);
        }),
      );
  }

  /** Listar todos los vinos paginados */
  listarVinosPaginados(pagina: number = 1, limite: number = 5) {
    const params = {
      pagina: pagina.toString(),
      limite: limite.toString(),
    };

    return this.http
      .get<ResponseVO>(API.vinos.paginado(), { params: buildParams(params) })
      .pipe(
        map((res) => {
          if (res.success) {
            return {
              items: res.data as VinoView[],
              total: res.totalRegistros || res.data.length,
              totalPaginas: res.totalPaginas || 1,
              paginaActual: res.pagina || 1,
              message: res.message,
            };
          } else {
            throw new Error(res.message || 'Error al cargar vinos paginados');
          }
        }),
        tap((res) =>
          this.logger.info(
            `📄 [VinoService] Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} registros cargados`,
          ),
        ),
        catchError((err) => {
          this.logger.error('❌ [VinoService] listarVinosPaginados:', err);
          return of({
            items: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: 1,
            message: err.message || 'Error al cargar vinos paginados',
          });
        }),
      );
  }

  /** Listar vinos para compras */
  listarVinosParaCompra() {
    return this.http
      .get<ResponseVO<VinoCompraView[]>>(API.vinos.compra())
      .pipe(
        map((res) => res.data as VinoCompraView[]),
        catchError((err) => {
          this.logger.error('❌ [VinoService] listarVinosParaCompra:', err);
          return throwError(() => err);
        }),
      );
  }

  /** Listar vinos para compras paginados */
  listarVinosParaCompraPaginados(pagina: number = 1, limite: number = 5) {
    const params = {
      pagina: pagina.toString(),
      limite: limite.toString(),
    };
    return this.http
      .get<ResponseVO>(API.vinos.compraPaginado(), { params: buildParams(params) })
      .pipe(
        map((res) => {
          if (res.success) {
            return {
              items: res.data as VinoCompraView[],
              total: res.totalRegistros || res.data.length,
              totalPaginas: res.totalPaginas || 1,
              paginaActual: res.pagina || 1,
              message: res.message,
            };
          } else {
            throw new Error(
              res.message || 'Error al cargar vinos para compra paginados',
            );
          }
        }),
        tap((res) =>
          this.logger.info(
            `📄 [VinoService] Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} registros cargados`,
          ),
        ),
        catchError((err) => {
          this.logger.error(
            '❌ [VinoService] listarVinosParaCompraPaginados:',
            err,
          );
          return of({
            items: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: 1,
            message:
              err.message || 'Error al cargar vinos para compra paginados',
          });
        }),
      );
  }

  /** Filtrar vinos para compra (Tipo 5) */
  filtrarVinosParaCompra(filters: {
    nombre?: string;
    proveedores?: string;
    categorias?: string;
    presentaciones?: string;
    tiposVino?: string;
    origenVino?: string;
  }) {

    const params = buildParams({
      nombre: filters.nombre,
      proveedores: filters.proveedores,
      categorias: filters.categorias,
      presentaciones: filters.presentaciones,
      tiposVino: filters.tiposVino,
      origenVino: filters.origenVino,
    });

    return this.http
      .get<ResponseVO<VinoCompraView[]>>(API.vinos.compraFiltro(), { params })
      .pipe(
        map(res => res.data as VinoCompraView[]),
        tap(res =>
          this.logger.info(
            `🔍 [VinoService] filtrarVinosParaCompra: ${res.length} resultados`
          )
        ),
        catchError(err => {
          this.logger.error('❌ [VinoService] filtrarVinosParaCompra:', err);
          return of([]);
        })
      );
  }

  /** Filtrar vinos para compra con paginación */
  filtrarVinosParaCompraPaginados(
    filters: {
      nombre?: string;
      proveedores?: string;
      categorias?: string;
      presentaciones?: string;
      tiposVino?: string;
      origenVino?: string;
    },
    pagina: number = 1,
    limite: number = 9
  ) {

    const params = buildParams({
      nombre: filters.nombre,
      proveedores: filters.proveedores,
      categorias: filters.categorias,
      presentaciones: filters.presentaciones,
      tiposVino: filters.tiposVino,
      origenVino: filters.origenVino,
      pagina,
      limite,
    });

    return this.http
      .get<ResponseVO>(API.vinos.compraFiltroPaginado(), { params })
      .pipe(
        map(res => {
          if (res.success) {
            return {
              items: res.data as VinoCompraView[],
              total: res.totalRegistros || res.data.length,
              totalPaginas: res.totalPaginas || 1,
              paginaActual: res.pagina || 1,
              message: res.message,
            };
          }
          throw new Error(res.message);
        }),
        tap(res =>
          this.logger.info(
            `🔍 Página ${res.paginaActual} de ${res.totalPaginas}`
          )
        ),
        catchError(err => {
          this.logger.error(
            '❌ filtrarVinosParaCompraPaginados:',
            err
          );
          return of({
            items: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: 1,
            message: err.message,
          });
        })
      );
  }

  /** Buscar vino por nombre   */
  buscarVinoPorNombre(nombre: string) {
    return this.http
      .get<ResponseVO<VinoView[]>>(API.vinos.filtro(), { params: buildParams({ nombre }) })
      .pipe(
        map((res) => res.data as VinoView[]),
        catchError((err) => {
          this.logger.error('❌ [VinoService] buscarVinoPorNombre:', err);
          return of([]);
        }),
      );
  }

  // ─── Mutaciones ────────────────────────────────────────────────────────────

  /** Registrar vino */
  registrarVino(vino: Vino) {
    return this.http.post<ResponseVO>(API.vinos.crear(), vino)
      .pipe(
        tap((res) => this.logger.info(`📥 [VinoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error registrarVino:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al registrar vino',
            data: null,
          } as ResponseVO);
        }),
      );
  }

  /** Actualizar vino */
  actualizarVino(id: number, vino: Vino) {
    return this.http.put<ResponseVO>(API.vinos.actualizar(id), vino)
      .pipe(
        tap((res) => this.logger.info(`✏️ [VinoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error actualizarVino:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al actualizar vino',
            data: null,
          } as ResponseVO);
        }),
      );
  }

  /** Eliminar vino */
  eliminarVino(idVino: number) {
    return this.http
      .patch<ResponseVO>(API.vinos.eliminar(idVino), null)
      .pipe(
        tap((res) => this.logger.info(`🗑️ [VinoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error eliminarVino:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al eliminar vino',
            data: null,
          } as ResponseVO);
        }),
      );
  }

}
