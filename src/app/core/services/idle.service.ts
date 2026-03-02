import { Injectable, NgZone } from '@angular/core';
import { NotificationService } from './notification/notification.service';

@Injectable({
  providedIn: 'root',
})
export class IdleService {

  private logoutTimeout: any;
  private warningTimeout: any;
  private listenersInicializados = false;

  private readonly tiempoInactivo = 30 * 60 * 1000; // 30 min
  private readonly tiempoWarning = 28 * 60 * 1000;  // 28 min

  /** Test */
  // private readonly tiempoWarning = 10 * 1000;   // 10 segundos
  // private readonly tiempoInactivo = 15 * 1000;  // 15 segundos
  
  private onLogout!: () => void;

  constructor(
    private ngZone: NgZone,
    private notify: NotificationService,
  ) { }

  start(onLogout: () => void): void {
    if (this.listenersInicializados) return;

    this.onLogout = onLogout;
    this.listenersInicializados = true;

    this.iniciarWarning();   // SOLO UNA VEZ
    this.resetLogoutTimer(); // se reinicia con actividad

    const eventos = [
      'mousemove',
      'mousedown',
      'keypress',
      'click',
      'scroll',
      'touchstart',
      'touchmove',
    ];

    eventos.forEach(evento =>
      window.addEventListener(evento, this.resetLogoutTimer, { passive: true })
    );
  }

  stop(): void {
    clearTimeout(this.logoutTimeout);
    clearTimeout(this.warningTimeout);

    const eventos = [
      'mousemove',
      'mousedown',
      'keypress',
      'click',
      'scroll',
      'touchstart',
      'touchmove',
    ];

    eventos.forEach(evento =>
      window.removeEventListener(evento, this.resetLogoutTimer)
    );

    this.listenersInicializados = false;
  }

  // -----------------------
  // WARNING (NO SE REINICIA)
  // -----------------------
  private iniciarWarning(): void {
    this.ngZone.runOutsideAngular(() => {
      this.warningTimeout = setTimeout(() => {
        this.ngZone.run(() => {
          this.notify.warning('Tu sesión está por expirar por inactividad');
        });
      }, this.tiempoWarning);
    });
  }

  // -----------------------
  // LOGOUT (SE REINICIA)
  // -----------------------
  private resetLogoutTimer = (): void => {
    clearTimeout(this.logoutTimeout);

    this.ngZone.runOutsideAngular(() => {
      this.logoutTimeout = setTimeout(() => {
        this.ngZone.run(() => this.onLogout());
      }, this.tiempoInactivo);
    });
  };
}