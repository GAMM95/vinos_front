import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, map, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { Register } from '../../auth/models/register.model';

@Injectable({
  providedIn: 'root',
})
export class RegisterService {
  private baseUrl = 'http://26.118.48.22:8080/auth';
  private registrado$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {}

  // Registro
  registrar(data: Register) {
    return this.http.post<any>(`${this.baseUrl}/registrar`, data).pipe(
      map((res) => res.success || false),
      catchError(() => of(false))
    );
  }

  getRegistered$() {
    return this.registrado$.asObservable();
  }

  setRegistered(value: boolean) {
    this.registrado$.next(value);
  }
}
