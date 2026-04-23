import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { Catalogo } from '../../../models/catalogo';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { CatalogoView } from '../../../models/dto/views/catalogoView';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class CatalogoService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /*** Registrar catalogo */
  registrarCatalogo(catalogo: Catalogo) {
    return this.http.post<ResponseVO>(API.catalogos.crear(), catalogo)
      .pipe(
        tap((res) => this.logger.info(`📥 [CatalogoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error registrarCatalogo:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al registrar catalogo',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Actualizar catalogo */
  actualizarCatalogo(id: number, catalogo: Catalogo) {
    return this.http
      .put<ResponseVO>(API.catalogos.actualizar(id), catalogo)
      .pipe(
        tap((res) => this.logger.info(`✏️ [CatalogoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error actualizarCatalogo:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al actualizar catálogo',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Cambiar estado: dar de alta o de baja */
  cambiarEstado(idCatalogo: number, activo: boolean) {
    const params = buildParams({ activo });
    return this.http
      .patch<ResponseVO>(API.catalogos.cambiarEstado(idCatalogo), {}, { params })
      .pipe(
        tap((res) => this.logger.info(`🔄 [CatalogoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [CatalogoService] cambiarEstado:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          });
        })
      );
  }

  /** Filtrar catalogos */
  filtrarCatalogos(idProveedor: number, termino?: string) {
    const params = buildParams({ idProveedor, termino: termino?.trim() || null });
    return this.http.get<ResponseVO>(API.catalogos.filtrar(), { params })
      .pipe(
        tap((res) => this.logger.info(`🔍 [CatalogoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [CatalogoService] filtrarCatalogos:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al filtrar catalogos',
            data: [],
          } as ResponseVO);
        })
      );
  }

  /** Listar catalogos */
  listarCatalogos() {
    return this.http.get<ResponseVO<Catalogo[]>>(API.catalogos.base()).pipe(
      map((res) => res.data as Catalogo[]),
      catchError((err) => {
        this.logger.error('❌ [CatalogoService] listarCatalogos:', err);
        return throwError(() => err);
      })
    );
  }

  /** Listar catalogos paginados por proveedor */
  listarCatalogosPaginados(
    idProveedor: number,
    pagina: number = 1,
    limite: number = 5
  ) {
    const params = buildParams({ idProveedor, pagina, limite });

    return this.http
      .get<ResponseVO>(API.catalogos.paginado(), { params })
      .pipe(
        map((res) => {
          if (res.success) {
            return {
              items: res.data as CatalogoView[],
              total: res.totalRegistros || res.data.length,
              totalPaginas: res.totalPaginas || 1,
              paginaActual: res.pagina || 1,
              message: res.message,
            };
          } else {
            throw new Error(
              res.message || 'Error al cargar catálogos paginados'
            );
          }
        }),
        tap((res) =>
          this.logger.info(
            `📄 [CatalogoService] Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} registros cargados`
          )
        ),
        catchError((err) => {
          this.logger.error(
            '❌ [CatalogoService] listarCatalogosPaginados:',
            err
          );
          return of({
            items: [],
            total: 0,
            totalPaginas: 1,
            paginaActual: 1,
            message: err.message || 'Error al cargar catálogos paginados',
          });
        })
      );
  }
}
