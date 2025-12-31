import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { catchError, map, of, Observable } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { LoggerService } from '../../../core/services/logger.service';
import { ResponseVO } from '../../../core/models/response-vo.model';
import { Usuario } from '../../../models/usuario';

@Injectable({
  providedIn: 'root',
})
export class PerfilService {
  private baseUrl = `${environment.apiUrl}/auth/me`;
  private baseUrlFoto = `${environment.apiUrl}/api/usuarios/`;

  constructor(private http: HttpClient, private logger: LoggerService) {}

  /** Obtener perfil del usuario actual */
  obtenerPerfil(): Observable<Usuario | null> {
    const token = localStorage.getItem('token');
    if (!token) return of(null);

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    return this.http.get<ResponseVO<Usuario>>(this.baseUrl, { headers }).pipe(
      map((res) => {
        const u = res.data;
        if (!u) return null;

        return {
          ...u,
          urlFoto: u.rutaFoto
            ? u.rutaFoto.startsWith('http')
              ? u.rutaFoto
              : `${environment.apiUrl}/${u.rutaFoto}`
            : 'assets/images/avatarSinFoto.png',
        };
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

    return this.http.post<any>(
      `${this.baseUrlFoto}${idUsuario}/foto`,
      formData,
      { headers }
    );
  }
}
