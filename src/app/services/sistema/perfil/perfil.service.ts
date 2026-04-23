import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map, of, Observable, tap, BehaviorSubject } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Usuario } from '../../../models/usuario';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  private baseUrlPerfil = `${environment.apiUrl}/api/v1/auth/usuarios/me`;
  private baseUrlUsuario = `${environment.apiUrl}/api/v1/usuarios/`;

  // BehaviorSubject para mantener el usuario actual
  private usuarioSubject = new BehaviorSubject<Usuario | null>(null);
  usuario$ = this.usuarioSubject.asObservable();

  // ─── Inyección de dependencias ────────────────────────────────────────────
  private http = inject(HttpClient);
  private logger = inject(LoggerService);


  getUsuario(): Usuario | null {
    return this.usuarioSubject.value;
  }

  setUsuario(usuario: Usuario | null): void {
    this.usuarioSubject.next(usuario);
  }

  limpiarUsuario(): void {
    this.usuarioSubject.next(null);
  }
  
  /** Obtener perfil del usuario actual */
  obtenerPerfil(): Observable<Usuario | null> {
    const token = localStorage.getItem('token');
    if (!token) return of(null);

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http
      .get<ResponseVO<Usuario>>(this.baseUrlPerfil, { headers })
      .pipe(
        map((res) => {
          const u = res.data;
          if (!u) return null;

          // Convertir rutaFoto en urlFoto
          const usuarioFinal: Usuario = {
            ...u,
            urlFoto: u.rutaFoto
              ? u.rutaFoto.startsWith('http')
                ? u.rutaFoto
                : `${environment.apiUrl}/${u.rutaFoto}`
              : 'assets/images/avatarSinFoto.png',
          };

          // Actualizamos el BehaviorSubject
          this.usuarioSubject.next(usuarioFinal);

          return usuarioFinal;
        }),
        catchError((err) => {
          console.error('❌ ERROR EN obtenerPerfil:', err);
          return of(null);
        })
      );
  }

  /** Actualizar foto de usuario */
  actualizarFoto(idUsuario: number, foto: File): Observable<any> {
    const formData = new FormData();
    formData.append('foto', foto);

    const token = localStorage.getItem('token') ?? '';
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http
      .post<any>(`${this.baseUrlUsuario}${idUsuario}/foto`, formData, {
        headers,
      })
      .pipe(
        tap((res) => {
          if (res.success && this.usuarioSubject.value) {
            // Actualizamos usuario con la nueva foto
            const usuarioActualizado = {
              ...this.usuarioSubject.value,
              rutaFoto: res.data,
              urlFoto: res.data.startsWith('http')
                ? res.data
                : `${environment.apiUrl}/${res.data}`,
            };
            this.usuarioSubject.next(usuarioActualizado);
            this.logger.info(
              '✅ Foto de perfil actualizada y notificada a suscriptores'
            );
          }
        })
      );
  }

  /** Actualizar perfil */
  actualizarPerfil(id: number, usuario: any) {
    const token = localStorage.getItem('token') ?? '';
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http
      .put<ResponseVO>(`${this.baseUrlUsuario}${id}`, usuario, { headers })
      .pipe(
        tap((res) => this.logger.info(`✏️ [PerfilService] ${res.message}`)),
        tap(() => this.obtenerPerfil().subscribe()), // refresca el BehaviorSubject
        catchError((err) => {
          this.logger.error('❌ Error actualizarPerfil:', err);
          return of({
            success: false,
            message: err.error?.message || 'Error al actualizar perfil',
            data: null,
          } as ResponseVO);
        })
      );
  }
}
