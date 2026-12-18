import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Fila } from './entidades';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  listar<T = Fila>(ruta: string, filtro: Record<string, string | number> = {}): Observable<T[]> {
    return this.http.get<T[]>(`/api/${ruta}`, { params: new HttpParams({ fromObject: filtro }) });
  }

  crear(ruta: string, cuerpo: Fila): Observable<Fila> {
    return this.http.post<Fila>(`/api/${ruta}`, cuerpo);
  }

  actualizar(ruta: string, id: number, cuerpo: Fila): Observable<Fila> {
    return this.http.put<Fila>(`/api/${ruta}/${id}`, cuerpo);
  }

  eliminar(ruta: string, id: number): Observable<void> {
    return this.http.delete<void>(`/api/${ruta}/${id}`);
  }
}
