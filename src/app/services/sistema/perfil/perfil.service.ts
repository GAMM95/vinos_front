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

  constructor(private http: HttpClient, private logger: LoggerService) {}

  obtenerPerfil(): Observable<Usuario | null> {
    const token = localStorage.getItem('token');

    console.log('📌 TOKEN ENCONTRADO:', token);

    if (!token) {
      console.warn('⚠️ No existe token, devolviendo null');
      return of(null);
    }

    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);

    console.log('📌 Enviando petición a:', this.baseUrl);

    return this.http.get<ResponseVO<Usuario>>(this.baseUrl, { headers }).pipe(
      map((res) => {
        console.log('📌 RESPUESTA DEL BACKEND:', res);
        return res.data ?? null;
      }),
      catchError((err) => {
        console.error('❌ ERROR EN obtenerPerfil:', err);
        return of(null);
      })
    );
  }
}
