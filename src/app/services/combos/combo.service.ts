import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoggerService } from '../../core/services/logger.service';
import { ResponseVO } from '../../core/models/response-vo.model';
import { UnidadVolumenCbo } from '../../models/dto/dropdowns/unidadVolumenCbo';
import { CategoriaCbo } from '../../models/dto/dropdowns/categoriaCbo';
import { SucursalCbo } from '../../models/dto/dropdowns/sucursalCbo';
import { VinoCbo } from '../../models/dto/dropdowns/vinoCbo';
import { PresentacionCbo } from '../../models/dto/dropdowns/presentacionCbo';
import { ProveedorCbo } from '../../models/dto/dropdowns/ProveedorCbo';
import { UsuarioCbo } from '../../models/dto/dropdowns/usuarioCbo';
import { API } from '../../core/api/api.endpoint';

@Injectable({
  providedIn: 'root',
})
export class ComboService {

  private http = inject(HttpClient);
  private logger = inject(LoggerService);

  /** Combo de unidades de volumen */
  listarCboUnidadVolumen() {
    return this.http
      .get<ResponseVO<UnidadVolumenCbo[]>>(API.combos.unidadesVolumen())
      .pipe(
        map((res) => res.data as UnidadVolumenCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboUnidadVolumen:', err);
          return of([]);
        }),
      );
  }

  /** Combo de categorias */
  listarCboCategoria() {
    return this.http
      .get<ResponseVO<CategoriaCbo[]>>(API.combos.categorias())
      .pipe(
        map((res) => res.data as CategoriaCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboCategoria:', err);
          return of([]);
        }),
      );
  }

  /** Listar proveedores */
  listarCboProveedor() {
    return this.http
      .get<ResponseVO<ProveedorCbo[]>>(API.combos.proveedores())
      .pipe(
        map((res) => res.data as ProveedorCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboProveedor:', err);
          return of([]);
        }),
      );
  }

  /** Combo de presentaciones*/
  listarCboPresentacion() {
    return this.http
      .get<ResponseVO<PresentacionCbo[]>>(API.combos.presentaciones())
      .pipe(
        map((res) => res.data as PresentacionCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboPresentacion:', err);
          return of([]);
        }),
      );
  }

  /** Combo de vinos*/
  listarCboVino() {
    return this.http.get<ResponseVO<VinoCbo[]>>(API.combos.vinos())
      .pipe(
        map((res) => res.data as VinoCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboVino:', err);
          return of([]);
        }),
      );
  }

  /** Combo de sucursales */
  listarCboSucursal() {
    return this.http
      .get<ResponseVO<SucursalCbo[]>>(API.combos.sucursales())
      .pipe(
        map((res) => res.data as SucursalCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarCboSucursal:', err);
          return of([]);
        }),
      );
  }

  /** Enum Tipo de Vino */
  listarTipoVino() {
    return this.http.get<any[]>(API.enums.tiposVino())
      .pipe(
        map((res) => res.map((e) => e.codigo)), // solo te quedas con el enum
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarTipoVino:', err);
          return of([]);
        }),
      );
  }

  /** Enum Origen de Vino */
  listarOrigenVino() {
    return this.http.get<any[]>(API.enums.origenesVino())
      .pipe(
        map((res) => res.map((e) => e.codigo)),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarOrigenVino:', err);
          return of([]);
        }),
      );
  }

  /** Combo de usuarios */
  listarComboUsuarios() {
    return this.http
      .get<ResponseVO<UsuarioCbo[]>>(API.combos.usuarios())
      .pipe(
        map((res) => res.data as UsuarioCbo[]),
        catchError((err) => {
          this.logger.error('❌ [ComboService] listarComboUsuarios:', err);
          return of([]);
        }),
      );
  }
}
