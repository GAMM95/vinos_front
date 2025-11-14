import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';

@Injectable({
  providedIn: 'root',
})
export class CategoriaService {
  private baseUrl = `${environment.apiUrl}/api/categorias`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Listar categorías */
  listarCategorias() {
    return this.http.get<ResponseVO>(this.baseUrl).pipe(
      map((res) => res.data),
      catchError((err) => {
        this.logger.error('❌ [CategoriaService] Error listarCategorias:', err);
        return of([]);
      })
    );
  }

  /** Registrar categoría */
  registrarCategoria(categoria: any) {
    return this.http.post<ResponseVO>(this.baseUrl, categoria).pipe(
      tap(() =>
        this.logger.info(
          '📥 [CategoriaService] Categoría registrada correctamente'
        )
      ),
      catchError((err) => {
        this.logger.error(
          '❌ [CategoriaService] Error registrarCategoria:',
          err
        );
        return of(null);
      })
    );
  }

  /** Actualizar categoría */
  actualizarCategoria(id: number, categoria: any) {
    return this.http.put<ResponseVO>(`${this.baseUrl}/${id}`, categoria).pipe(
      tap(() =>
        this.logger.info(
          `✏️ [CategoriaService] Categoría actualizada (ID: ${id})`
        )
      ),
      catchError((err) => {
        this.logger.error(
          '❌ [CategoriaService] Error actualizarCategoria:',
          err
        );
        return of(null);
      })
    );
  }

  /** Cambiar estado (activar/inactivar) */
  cambiarEstado(id: number) {
    return this.http.patch<ResponseVO>(`${this.baseUrl}/${id}/estado`, {}).pipe(
      tap(() =>
        this.logger.info(
          `🔄 [CategoriaService] Estado de categoría cambiado (ID: ${id})`
        )
      ),
      catchError((err) => {
        this.logger.error('❌ [CategoriaService] Error cambiarEstado:', err);
        return of(null);
      })
    );
  }

  /** Combo de categorías */
  comboCategorias() {
    return this.http.get<ResponseVO>(`${this.baseUrl}/combo`).pipe(
      map((res) => res.data),
      catchError((err) => {
        this.logger.error('❌ [CategoriaService] Error comboCategorias:', err);
        return of([]);
      })
    );
  }
}
