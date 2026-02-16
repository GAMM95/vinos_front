import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoggerService {
  private readonly isProd = environment.production;

  private format(label: string, color: string, icon: string): string {
    const time = new Date().toLocaleTimeString();
    return `%c${icon} [${label}] ${time}`;
  }

  private print(
    method: 'log' | 'info' | 'warn' | 'error' | 'debug',
    label: string,
    color: string,
    icon: string,
    message: string,
    ...optionalParams: any[]
  ): void {
    // Evita mostrar logs en producción
    if (this.isProd && method !== 'error') return;

    const css = `color: ${color}; font-weight: bold;`;
    console[method](
      this.format(label, color, icon),
      css,
      message,
      ...optionalParams,
    );
  }

  info(message: string, ...optionalParams: any[]): void {
    this.print('info', 'INFO', 'DodgerBlue', 'ℹ️', message, ...optionalParams);
  }

  success(message: string, ...optionalParams: any[]): void {
    this.print('log', 'SUCCESS', 'LimeGreen', '✅', message, ...optionalParams);
  }

  warn(message: string, ...optionalParams: any[]): void {
    this.print('warn', 'WARN', 'Orange', '⚠️', message, ...optionalParams);
  }

  error(message: string, ...optionalParams: any[]): void {
    this.print('error', 'ERROR', 'Red', '❌', message, ...optionalParams);
  }

  debug(message: string, ...optionalParams: any[]): void {
    this.print('debug', 'DEBUG', 'Gray', '🧩', message, ...optionalParams);
  }

  table(label: string, data: any[]): void {
    if (this.isProd) return;

    console.groupCollapsed(`📊 ${label}`);
    console.table(data);
    console.groupEnd();
  }
  
  group(label: string, callback: () => void): void {
    if (this.isProd) return;

    console.group(label);
    callback();
    console.groupEnd();
  }
}
