export interface ResponseVO<T = any> {
  success: boolean;
  message: string;
  data?: T;
  pagina?: number;
  limite?: number;
  totalPaginas?: number;
  totalRegistros?: number;
}
