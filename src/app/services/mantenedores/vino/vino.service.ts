import { Injectable } from '@angular/core';
import { environment } from '../../../../environments/environment';
import { HttpClient } from '@angular/common/http';
import { LoggerService } from '../../../core/services/logger.service';
import { Vino } from '../../../models/vino';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { VinoView } from '../../../models/dto/views/vinoView';
import { VinoCompraView } from '../../../models/dto/views/vinoCompraView';

@Injectable({
  providedIn: 'root',
})
export class VinoService {
  private baseUrl = `${environment.apiUrl}/api/vinos`;

  constructor(
    private http: HttpClient,
    private logger: LoggerService,
  ) {}

  /** Registrar vino */
  registrarVino(vino: Vino) {
    return this.http.post<ResponseVO>(this.baseUrl, vino).pipe(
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
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, vino).pipe(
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
      .patch<ResponseVO>(`${this.baseUrl}/${idVino}/eliminar`, null)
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

  /** Buscar vino por nombre   */
  buscarVinoPorNombre(nombre: string) {
    return this.http
      .get<ResponseVO<VinoView[]>>(`${this.baseUrl}/filtrar?nombre=${nombre}`)
      .pipe(
        map((res) => res.data as VinoView[]),
        catchError((err) => {
          this.logger.error('❌ [VinoService] buscarVinoPorNombre:', err);
          return of([]);
        }),
      );
  }

  /** Listar todos los vinos */
  listarVinos() {
    return this.http.get<ResponseVO<VinoView[]>>(this.baseUrl).pipe(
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
      .get<ResponseVO>(`${this.baseUrl}/paginado`, { params })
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
      .get<ResponseVO<VinoCompraView[]>>(`${this.baseUrl}/compra`)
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
      .get<ResponseVO>(`${this.baseUrl}/compra/paginado`, { params })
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
    proveedores?: string; // Ej: "1,2,3"
    categorias?: string; // Ej: "1,5"
    presentaciones?: string; // Ej: "1,2,3"
    tiposVino?: string; // Ej: "A granel,Envasado"
    origenVino?: string; // Ej: "Cascas"
  }) {
    // Construir query params dinámicamente
    const params = new URLSearchParams();

    if (filters.nombre) params.set('nombre', filters.nombre);
    if (filters.proveedores) params.set('proveedores', filters.proveedores);
    if (filters.categorias) params.set('categorias', filters.categorias);
    if (filters.presentaciones)
      params.set('presentaciones', filters.presentaciones);
    if (filters.tiposVino) params.set('tiposVino', filters.tiposVino);
    if (filters.origenVino) params.set('origenVino', filters.origenVino);

    const url = `${this.baseUrl}/compra/filtrar?${params.toString()}`;

    return this.http.get<ResponseVO<VinoCompraView[]>>(url).pipe(
      map((res) => res.data as VinoCompraView[]),
      tap((res) =>
        this.logger.info(
          `🔍 [VinoService] filtrarVinosParaCompra: ${res.length} resultados`,
        ),
      ),
      catchError((err) => {
        this.logger.error('❌ [VinoService] filtrarVinosParaCompra:', err);
        return of([] as VinoCompraView[]);
      }),
    );
  }

  /** Filtrar vinos para compra con paginación */
  filtrarVinosParaCompraPaginados(
    filters: {
      nombre?: string;
      proveedores?: string; // "1,2,3"
      categorias?: string; // "1,5"
      presentaciones?: string; // "1,6"
      tiposVino?: string; // "A_GRANEL,ENVASADO"
      origenVino?: string; // "CASCAS"
    },
    pagina: number = 1,
    limite: number = 9,
  ) {
    // Construir query params dinámicamente
    const params = new URLSearchParams();
    if (filters.nombre) params.set('nombre', filters.nombre);
    if (filters.proveedores) params.set('proveedores', filters.proveedores);
    if (filters.categorias) params.set('categorias', filters.categorias);
    if (filters.presentaciones)
      params.set('presentaciones', filters.presentaciones);
    if (filters.tiposVino) params.set('tiposVino', filters.tiposVino);
    if (filters.origenVino) params.set('origenVino', filters.origenVino);

    // Agregar paginación
    params.set('pagina', pagina.toString());
    params.set('limite', limite.toString());

    const url = `${this.baseUrl}/compra/filtrar/paginado?${params.toString()}`;

    return this.http.get<ResponseVO>(url).pipe(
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
            res.message || 'Error al filtrar vinos para compra paginados',
          );
        }
      }),
      tap((res) =>
        this.logger.info(
          `🔍 [VinoService] Página ${res.paginaActual} de ${res.totalPaginas}, ${res.items.length} resultados filtrados`,
        ),
      ),
      catchError((err) => {
        this.logger.error(
          '❌ [VinoService] filtrarVinosParaCompraPaginados:',
          err,
        );
        return of({
          items: [] as VinoCompraView[],
          total: 0,
          totalPaginas: 1,
          paginaActual: 1,
          message:
            err.message || 'Error al filtrar vinos para compra paginados',
        });
      }),
    );
  }
}
