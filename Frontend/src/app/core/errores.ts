import { HttpErrorResponse } from '@angular/common/http';

export function mensajeError(e: unknown): string {
  if (e instanceof HttpErrorResponse) {
    const errores = e.error?.errors as Record<string, string | string[]> | undefined;
    if (errores) { return Object.values(errores).flat().join(' '); }
    if (e.error?.message) { return String(e.error.message); }
    if (e.status === 0) { return 'No hay conexion con el servidor.'; }
  }
  return 'No se pudo completar la operacion.';
}
