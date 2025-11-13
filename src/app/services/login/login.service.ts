import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Register } from '../../auth/models/register.model';
import { Login } from '../../auth/models/login.model';
import { Usuario } from '../../models/usuario';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private baseUrl = 'http://26.118.48.22:8080/auth';
  private tokenKey = 'token';
  private userKey = 'usuario';
  private loggedIn$ = new BehaviorSubject<boolean>(this.tieneToken());

  constructor(private http: HttpClient, private router: Router) {}

  // Login
  login(data: Login) {
    console.log('AuthService login llamado con:', data);

    return this.http.post<any>(`${this.baseUrl}/login`, data).pipe(
      tap((res) => console.log('Respuesta del backend:', res)),
      map((res) => {
        if (res.success && res.data?.accessToken) {
          console.log('Guardando token en localStorage');
          localStorage.setItem(this.tokenKey, res.data.accessToken);
          localStorage.setItem(this.userKey, JSON.stringify(res.data.usuario));
          this.loggedIn$.next(true);
          return true;
        }
        return false;
      }),
      catchError((err) => {
        console.error('Error en login:', err);
        return of(false);
      })
    );
  }

  // Logout
  logout() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.loggedIn$.next(false);
    this.router.navigate(['/login']);
  }

  // Obtener token
  obtenerToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  // Obtener usuario
  obtenerUsuario(): Usuario | null {
    const user = localStorage.getItem(this.userKey);
    return user ? (JSON.parse(user) as Usuario) : null;
  }

  // Estado de sesión
  estaLogeado(): boolean {
    return this.loggedIn$.value;
  }

  // Verifica token al iniciar la app
  private tieneToken(): boolean {
    return !!localStorage.getItem(this.tokenKey);
  }

  // Observable para otros componentes
  getLoggedIn$() {
    return this.loggedIn$.asObservable();
  }
}
