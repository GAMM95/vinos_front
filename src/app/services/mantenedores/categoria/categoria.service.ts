import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Categoria } from '../../../models/categoria';

@Injectable({
  providedIn: 'root',
})
export class CategoriaService {
  private baseUrl = `${environment.apiUrl}/api/categorias`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Registrar categoría */
  registrarCategoria(categoria: any) {
    return this.http.post<ResponseVO>(this.baseUrl, categoria).pipe(
      tap((res) => this.logger.info(`📥 [CategoriaService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error registrarCategoria:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al registrar categoría',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Actualizar categoría */
  actualizarCategoria(id: number, categoria: any) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, categoria).pipe(
      tap((res) => this.logger.info(`✏️ [CategoriaService] ${res.message}`)),
      catchError((err) => {
        this.logger.error('❌ Error actualizarCategoria:', err);

        return of({
          success: false,
          message: err.error?.message || 'Error al actualizar categoría',
          data: null,
        } as ResponseVO);
      })
    );
  }

  /** Cambiar estado */
  cambiarEstado(idCategoria: number, activo: boolean) {
    return this.http
      .patch<ResponseVO>(
        `${this.baseUrl}/${idCategoria}/estado?activo=${activo}`,
        {}
      )
      .pipe(
        tap((res) => this.logger.info(`🔄 [CategoriaService] ${res.message}`)),
        catchError((err) => {
          this.logger.error('❌[CategoriaService] Error cambiarEstado:', err);

          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar estado',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /** Combo categorías */
  comboCategorias() {
    return this.http.get<ResponseVO>(`${this.baseUrl}/combo`).pipe(
      map((res) => res.data),
      catchError((err) => {
        this.logger.error('❌ Error comboCategorias:', err);
        return of([]);
      })
    );
  }

  /** Listar categorías */
  listarCategorias() {
    return this.http.get<ResponseVO<Categoria[]>>(this.baseUrl).pipe(
      map((res) => res.data as Categoria[]),
      catchError((err) => {
        this.logger.error('❌ [CategoriaService] Error listarCategorias:', err);
        return throwError(() => err);
      })
    );
  }
}
