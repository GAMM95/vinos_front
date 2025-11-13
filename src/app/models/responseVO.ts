export interface ResponseVO<T = any> {
  success: boolean;
  message: string;
  data?: T;

  // Opcionales de paginación
  pagina?: number;
  limite?: number;
  totalPaginas?: number;
  totalRegistros?: number;
}
