import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Proveedor } from '../../../models/proveedor';
import { API } from '../../../core/api/api.endpoint';
import { buildParams } from '../../../core/api/http-params.util';

@Injectable({
  providedIn: 'root',
})
export class ProveedorService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Registrar proveedor */
  registrarProveedor(proveedor: Proveedor) {
    return this.http.post<ResponseVO>(API.proveedores.crear(), proveedor)
      .pipe(
        tap((res) => this.logger.info(`📥 [ProveedorService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error registrarProveedor:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al registrar proveedor',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Actualizar proveedor */
  actualizarProveedor(id: number, proveedor: Proveedor) {
    return this.http.put<ResponseVO>(API.proveedores.actualizar(id), proveedor)
      .pipe(
        tap((res) => this.logger.info(`✏️ [ProveedorService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ Error actualizarProveedor:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al actualizar proveedor',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Cambiar estado: dar de alta o de baja */
  cambiarEstado(idProveedor: number, activo: boolean) {
    const params = buildParams({ activo });
    return this.http
      .patch<ResponseVO>(API.proveedores.cambiarEstado(idProveedor), {}, { params })
      .pipe(
        tap((res) => this.logger.info(`🔄 [ProveedorService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌ [ProveedorService] cambiarEstado:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          });
        })
      );
  }

  /** Filtrar proveedores */
  filtrarProveedor(termino: string) {
    const params = buildParams({ termino });
    return this.http
      .get<ResponseVO<Proveedor[]>>(API.proveedores.filtrar(), { params })
      .pipe(
        map((res) => res.data as Proveedor[]),
        catchError((err) => {
          this.logger.error('❌ [ProveedorService] filtrarProveedor:', err);
          return of([]);
        })
      );
  }

  /** Listar proveedores */
  listarProveedores() {
    return this.http.get<ResponseVO<Proveedor[]>>(API.proveedores.base())
      .pipe(
        map((res) => res.data as Proveedor[]),
        catchError((err) => {
          this.logger.error('❌ [ProveedorService] listarProveedores:', err);
          return throwError(() => err);
        })
      );
  }
}
