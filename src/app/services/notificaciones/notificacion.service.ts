import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { WebsocketService } from '../../core/services/websocket/websotcket.service';
import { LoggerService } from '../../core/services/logger.service';
import { Notificacion } from '../../models/Notificacion';

@Injectable({ providedIn: 'root' })
export class NotificacionService {

  // URL 
  private baseUrl = `${environment.apiUrl}/api/notificaciones`;

  private titleService = inject(Title);
  private http = inject(HttpClient);
  private router = inject(Router);
  private websocketService = inject(WebsocketService);
  private logger = inject(LoggerService);

  private audio = new Audio('/assets/sounds/notif1.mp3');

  // Estado reactivo
  private notificacionesSubject = new BehaviorSubject<Notificacion[]>([]);
  notificaciones$ = this.notificacionesSubject.asObservable();

  noLeidas$ = this.notificaciones$.pipe(
    map(lista => lista.filter(n => !n.leida).length)
  );


  constructor() {

    this.websocketService.notificacion$.subscribe(notificacion => {

      this.logger.debug('🔔 Notificación WS recibida:', notificacion);

      // Sonido
      this.reproducirSonido();

      // 1. Mostrar inmediatamente (UX)
      const actual = this.notificacionesSubject.getValue();
      this.notificacionesSubject.next([notificacion, ...actual]);

      // 2. Sincronizar con backend (consistencia)
      setTimeout(() => {
        this.cargarNotificaciones();
      }, 500); // pequeño delay para asegurar persistencia en backend
    });

    //  Título
    this.noLeidas$.subscribe(count => {
      this.actualizarTitulo(count);
    });
  }

  cargarNotificaciones(): void {
    this.http.get<any>(`${this.baseUrl}`).subscribe({
      next: (res) => {
        const data: Notificacion[] = res.data ?? res;

        const actual = this.notificacionesSubject.getValue();

        // ✅ Merge correcto (sin perder estado ni duplicar)
        const mapa = new Map(actual.map(n => [n.idNotificacion, n]));

        data.forEach(n => {
          mapa.set(n.idNotificacion, n); // sobrescribe si ya existe
        });

        this.notificacionesSubject.next(Array.from(mapa.values()));
      },
      error: (err) => this.logger.error('❌ Error al cargar notificaciones', err)
    });
  }

  /** Marcar una como leída y navegar a la ruta */
  marcarLeida(notif: Notificacion): void {

    this.logger.debug('🧭 Navegando a ruta:', notif.ruta);

    // 1. Actualización optimista
    const actual = this.notificacionesSubject.getValue();

    this.notificacionesSubject.next(
      actual.map(n =>
        n.idNotificacion === notif.idNotificacion
          ? { ...n, leida: true }
          : n
      )
    );

    // 2. Persistir en backend
    this.http.patch<void>(
      `${this.baseUrl}/${notif.idNotificacion}/leer`, {}
    ).subscribe({
      error: (err) => {
        this.logger.error('❌ Error al marcar leída', err);
        // rollback opcional
        this.cargarNotificaciones();
      }
    });

    // 3. Navegar
    if (notif.ruta) {
      this.router.navigate([notif.ruta]);
    }
  }

  /** Marcar todas como leídas */
  marcarTodasLeidas(): void {

    const actual = this.notificacionesSubject.getValue();

    // 1. UI inmediata
    this.notificacionesSubject.next(
      actual.map(n => ({ ...n, leida: true }))
    );

    // 2. Backend
    this.http.patch<void>(`${this.baseUrl}/leer-todas`, {}).subscribe({
      error: (err) => {
        this.logger.error('❌ Error al marcar todas leídas', err);
        //  sincronizar
        this.cargarNotificaciones();
      }
    });
  }

  private lastCount = -1;

  private actualizarTitulo(count: number) {

    // evitar renders innecesarios
    if (count === this.lastCount) return;
    this.lastCount = count;
    const base = 'Viña Cascas';
    const titulo = count > 0
      ? `(${count}) ${base}`
      : base;
    this.titleService.setTitle(titulo);
  }


  private reproducirSonido(): void {

  // 🔕 No sonar si el usuario ya está viendo la app
  if (document.visibilityState === 'visible') return;

  this.audio.currentTime = 0;
  this.audio.play().catch(() => {
    this.logger.warn('🔇 Audio bloqueado');
  });
}
}





// import { inject, Injectable } from '@angular/core';
// import { Title } from '@angular/platform-browser';
// import { HttpClient } from '@angular/common/http';
// import { Router } from '@angular/router';
// import { BehaviorSubject, map } from 'rxjs';
// import { environment } from '../../../environments/environment';
// import { WebsocketService } from '../../core/services/websocket/websotcket.service';
// import { LoggerService } from '../../core/services/logger.service';
// import { Notificacion } from '../../models/Notificacion';

// @Injectable({ providedIn: 'root' })
// export class NotificacionService {

//   // URL 
//   private baseUrl = `${environment.apiUrl}/api/notificaciones`;

//   private titleService = inject(Title);
//   private http = inject(HttpClient);
//   private router = inject(Router);
//   private websocketService = inject(WebsocketService);
//   private logger = inject(LoggerService);

//   // Estado reactivo
//   private notificacionesSubject = new BehaviorSubject<Notificacion[]>([]);
//   notificaciones$ = this.notificacionesSubject.asObservable();

//   noLeidas$ = this.notificaciones$.pipe(
//     map(lista => lista.filter(n => !n.leida).length)
//   );

//   constructor() {
//     // 🔥 Cuando llega evento WS — agregar al inicio de la lista
//     this.websocketService.notificacion$.subscribe(notificacion => {
//       this.logger.debug('🔔 Notificación WS recibida:', notificacion);
//       const actual = this.notificacionesSubject.getValue();
//       // Agregar al inicio para que aparezca primero
//       this.notificacionesSubject.next([notificacion, ...actual]);
//     });

//     // 🔥 Cuando se actualiza el count — actualizar titulo
//     this.noLeidas$.subscribe(count => {
//       this.actualizarTitulo(count);
//     });
//   }

//   // notificacion.service.ts
//   cargarNotificaciones(): void {
//     this.http.get<any>(`${this.baseUrl}`).subscribe({
//       next: (res) => {
//         const data: Notificacion[] = res.data ?? res;

//         // ✅ Mergear en lugar de reemplazar
//         const actual = this.notificacionesSubject.getValue();
//         const idsExistentes = new Set(actual.map(n => n.idNotificacion));
//         const soloNuevas = data.filter(n => !idsExistentes.has(n.idNotificacion));

//         this.notificacionesSubject.next([...actual, ...soloNuevas]);
//       },
//       error: (err) => this.logger.error('❌ Error al cargar notificaciones', err)
//     });
//   }

//   /** Marcar una como leída y navegar a la ruta */
//   marcarLeida(notif: Notificacion): void {
//     this.logger.debug('🧭 Navegando a ruta:', notif.ruta);
//     // 1. Actualizar visualmente de inmediato
//     const actual = this.notificacionesSubject.getValue();
//     this.notificacionesSubject.next(
//       actual.map(n => n.idNotificacion === notif.idNotificacion
//         ? { ...n, leida: true } : n)
//     );

//     // 2. Persistir en backend — ✅ PATCH como el controller
//     this.http.patch<void>(
//       `${this.baseUrl}/${notif.idNotificacion}/leer`, {}
//     ).subscribe({
//       error: (err) => this.logger.error('❌ Error al marcar leída', err)
//     });

//     // 3. Navegar a la ruta de la notificación
//     if (notif.ruta) {
//       this.router.navigate([notif.ruta]);
//     }
//   }


//   /** Marcar todas como leídas */
//   marcarTodasLeidas(): void {
//     // 1. Actualizar visualmente
//     const actual = this.notificacionesSubject.getValue();
//     this.notificacionesSubject.next(
//       actual.map(n => ({ ...n, leida: true }))
//     );

//     // 2. Persistir — ✅ PATCH como el controller
//     this.http.patch<void>(`${this.baseUrl}/leer-todas`, {}).subscribe({
//       error: (err) => this.logger.error('❌ Error al marcar todas leídas', err)
//     });
//   }


//   private lastCount = -1;

//   private actualizarTitulo(count: number) {

//     // 🔒 evitar renders innecesarios
//     if (count === this.lastCount) return;

//     this.lastCount = count;

//     const base = 'Viña Cascas';

//     const titulo = count > 0
//       ? `(${count}) 🔔 ${base}`
//       : base;

//     this.titleService.setTitle(titulo);
//   }
// }