import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Proveedor } from '../../../models/proveedor';
@Injectable({
  providedIn: 'root',
})
export class ProveedorService {
  private baseUrl = `${environment.apiUrl}/api/proveedores`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Registrar proveedor */
  registrarProveedor(proveedor: Proveedor) {
    return this.http.post<ResponseVO>(this.baseUrl, proveedor).pipe(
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
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, proveedor).pipe(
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
    return this.http
      .patch<ResponseVO>(
        `${this.baseUrl}/${idProveedor}/estado?activo=${activo}`,
        {}
      )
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
    return this.http
      .get<ResponseVO<Proveedor[]>>(
        `${this.baseUrl}/filtrar?termino=${termino}`
      )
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
    return this.http.get<ResponseVO<Proveedor[]>>(this.baseUrl).pipe(
      map((res) => res.data as Proveedor[]),
      catchError((err) => {
        this.logger.error('❌ [ProveedorService] listarProveedores:', err);
        return throwError(() => err);
      })
    );
  }
}
