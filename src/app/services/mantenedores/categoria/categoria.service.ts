import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap, throwError } from 'rxjs';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Categoria } from '../../../models/categoria';
import { API } from '../../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class CategoriaService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Registrar categoría */
  registrarCategoria(categoria: any) {
    return this.http.post<ResponseVO>(API.categorias.crear(), categoria)
      .pipe(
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
    return this.http.put<ResponseVO>(API.categorias.actualizar(id), categoria)
      .pipe(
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
      .patch<ResponseVO>(API.categorias.cambiarEstado(idCategoria), {})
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

  /** Listar categorías */
  listarCategorias() {
    return this.http.get<ResponseVO<Categoria[]>>(API.categorias.base())
      .pipe(
        map((res) => res.data as Categoria[]),
        catchError((err) => {
          this.logger.error('❌ [CategoriaService] Error listarCategorias:', err);
          return throwError(() => err);
        })
      );
  }
}
