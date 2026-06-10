import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
// ajusta ruta
import { Observable } from 'rxjs';
import { API } from '../../core/api/api.endpoint';


@Injectable({
  providedIn: 'root',
})
export class ReportesService {

  constructor(private http: HttpClient) { }

  /** 📄 Descargar PDF de todas las compras */
  descargarComprasPdf(): Observable<Blob> {
    return this.http.get(API.reportes.comprasPdf(), {
      responseType: 'blob',
    });
  }

  /** 📄 Descargar PDF de detalle de compra */
  descargarDetalleCompraPdf(idCompra: number): Observable<Blob> {
    return this.http.get(API.reportes.detalleCompraPdf(idCompra), {
      responseType: 'blob' as 'json'
    }) as Observable<Blob>;
  }
}