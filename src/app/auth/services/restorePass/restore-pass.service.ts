import { inject, Injectable } from '@angular/core';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { HttpClient } from '@angular/common/http';
import { API } from '../../../core/api/api.endpoint';
@Injectable({
  providedIn: 'root',
})
export class RestorePassService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);


  /* Restablecer contraseña de un usuario (solo administrador) */
  resetearPassword(idUsuario: number, nuevaPassword: string) {
    const token = localStorage.getItem('token'); // obtener token
    if (!token) {
      this.logger.error('❌ No hay token de autenticación disponible');
      return of({
        success: false,
        message: 'No estás autenticado',
        data: null,
      } as ResponseVO);
    }
    return this.http
      .patch<ResponseVO>(
        API.auth.resetPassword(idUsuario),
        { nuevaPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      .pipe(
        tap((res) => {
          this.logger.info(`🔑 [UsuarioService] ${res.message}`);
        }),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] resetearPassword:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al resetear contraseña',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /* Cambiar contraseña del usuario autenticado */
  cambiarPassword(actual: string, nueva: string) {
    return this.http
      .patch<ResponseVO>(API.auth.cambiarPassword(), { actual, nueva, })
      .pipe(
        tap((res) => {
          this.logger.info(`🔐 [UsuarioService] ${res.message}`);
        }),
        catchError((err) => {
          this.logger.error('❌ [UsuarioService] cambiarPassword:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al cambiar contraseña',
            data: null,
          } as ResponseVO);
        })
      );
  }

  /* Solicitar email de recuperación de contraseña */
  solicitarRecuperacion(email: string) {
    return this.http
      .post<ResponseVO>(API.auth.solicitarRecuperacion(), { email })
      .pipe(
        map(res => ({ success: res.success, message: res.message })),
        catchError(err =>
          of({
            success: false,
            message: err.error?.message || 'Error de conexión',
          })
        )
      );
  }

  /* Restaurar contraseña usando token recibido por email */
  restaurarPassword(token: string, nuevaPassword: string) {
    this.logger.debug('🔑 [RestorePassService] Restableciendo contraseña...');
    return this.http
      .post<ResponseVO>(API.auth.restaurarPassword(), { token, nuevaPassword, })
      .pipe(
        tap((res) =>
          this.logger.info(
            '📨 Mensaje backend restaurar password:',
            res.message
          )
        ),
        map((res) => ({
          success: res.success,
          message: res.message,
        })),
        catchError((err) => {
          this.logger.error('❌ Error en restaurarPassword', err);
          return of({
            success: false,
            message: err.error?.message || 'Error de conexión con el servidor',
          });
        })
      );
  }
}
