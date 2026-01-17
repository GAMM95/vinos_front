import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { Catalogo } from '../../../models/catalogo';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { CatalogoView } from '../../../models/views/catalogoView';

@Injectable({
  providedIn: 'root',
})
export class CatalogoService {
  private baseUrl = `${environment.apiUrl}/api/catalogos`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /*** Registrar catalogo */
  registrarCatalogo(catalogo: Catalogo) {
    return this.http.post<ResponseVO>(this.baseUrl, catalogo).pipe(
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
  actualizarCatalogo(catalogo: Catalogo) {
    return this.http
      .put<ResponseVO>(`${this.baseUrl}/${catalogo.idCatalogo}`, catalogo)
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
    return this.http
      .patch<ResponseVO>(
        `${this.baseUrl}/${idCatalogo}/estado?activo=${activo}`,
        {}
      )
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
  filtrarCatalogos(filtro: any) {
    return this.http
      .get<ResponseVO>(`${this.baseUrl}/filtrar`, { params: filtro })
      .pipe(
        tap((res) => this.logger.info(`🔍 [CatalogoService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [CatalogoService] filtrarCatalogos:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al filtrar catalogos',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Listar catalogos */
  listarCatalogos() {
    return this.http.get<ResponseVO<Catalogo[]>>(this.baseUrl).pipe(
      map((res) => res.data as Catalogo[]),
      catchError((err) => {
        this.logger.error('❌ [CatalogoService] listarCatalogos:', err);
        return throwError(() => err);
      })
    );
  }

  /** Listar catalogos paginados por proveedor */
  // listarCatalogosPaginados(
  //   idProveedor: number,
  //   pagina: number = 1,
  //   limite: number = 5
  // ) {
  //   const params = {
  //     idProveedor: idProveedor.toString(),
  //     pagina: pagina.toString(),
  //     limite: limite.toString(),
  //   };

  //   return this.http
  //     .get<ResponseVO>(`${this.baseUrl}/paginado`, { params })
  //     .pipe(
  //       map((res) => {
  //         if (res.success) {
  //           return {
  //             items: res.data as CatalogoView[],
  //             total: res.totalRegistros || res.data.length,
  //             totalPaginas: res.totalPaginas || 1,
  //             paginaActual: res.pagina || 1,
  //             message: res.message,
  //           };
  //         } else {
  //           throw new Error(
  //             res.message || 'Error al cargar catálogos paginados'
  //           );
  //         }
  //       }),
  //       tap((res) =>
  //         this.logger.info(
  //           `📄 [CatalogoService] Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} registros cargados`
  //         )
  //       ),
  //       catchError((err) => {
  //         this.logger.error(
  //           '❌ [CatalogoService] listarCatalogosPaginados:',
  //           err
  //         );
  //         return of({
  //           items: [],
  //           total: 0,
  //           totalPaginas: 1,
  //           paginaActual: 1,
  //           message: err.message || 'Error al cargar catálogos paginados',
  //         });
  //       })
  //     );
  // }
  listarCatalogosPaginados(
    idProveedor: number,
    pagina: number = 1,
    limite: number = 5
  ) {
    const params = {
      idProveedor: idProveedor.toString(),
      pagina: pagina.toString(),
      limite: limite.toString(),
    };

    return this.http
      .get<ResponseVO>(`${this.baseUrl}/paginado`, { params })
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
