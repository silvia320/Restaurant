import { Component, DestroyRef, OnInit, ViewChild, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, combineLatest, forkJoin } from 'rxjs';
import { ApiService } from '../core/api.service';
import { Campo, ENTIDADES, EntidadMeta, Fila, Hijo, metaDe } from '../core/entidades';
import { mensajeError } from '../core/errores';
import { fechaCorta, moneda } from '../core/formatos';
import { MenuPdfService } from '../pdf/menu-pdf.service';
import { DatosFormulario, FormularioComponent } from './formulario';

@Component({
  selector: 'app-lista',
  imports: [
    MatTableModule, MatPaginatorModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatMenuModule, MatProgressBarModule, MatTooltipModule
  ],
  template: `
    <div class="cabecera">
      @if (padreId) {
        <button mat-icon-button (click)="volver()" matTooltip="Volver"><mat-icon>arrow_back</mat-icon></button>
      }
      <div>
        <h2>{{ meta.titulo }}</h2>
        @if (padreId && meta.padre) {
          <div class="sub">{{ meta.padre.etiqueta }} #{{ padreId }}</div>
        }
      </div>
      <span class="espacio"></span>
      @if (meta.ruta === 'menu') {
        <button mat-stroked-button (click)="imprimirMenu()" [disabled]="preparando">
          <mat-icon>print</mat-icon> Imprimir menu
        </button>
        <button mat-stroked-button (click)="descargarMenu()" [disabled]="preparando">
          <mat-icon>picture_as_pdf</mat-icon> Descargar PDF
        </button>
      }
      <button mat-flat-button (click)="abrirForm()">
        <mat-icon>add</mat-icon> Nuevo {{ meta.singular.toLowerCase() }}
      </button>
    </div>

    <mat-form-field appearance="outline" class="buscar">
      <mat-label>Buscar</mat-label>
      <input matInput (input)="buscar($event)" autocomplete="off">
      <mat-icon matSuffix>search</mat-icon>
    </mat-form-field>

    @if (cargando || preparando) {
      <mat-progress-bar mode="indeterminate"></mat-progress-bar>
    }

    <div class="tabla mat-elevation-z1">
      <table mat-table [dataSource]="fuente">
        @for (c of camposLista; track c.prop) {
          <ng-container [matColumnDef]="c.prop">
            <th mat-header-cell *matHeaderCellDef>{{ c.etiqueta }}</th>
            <td mat-cell *matCellDef="let fila">{{ celda(fila, c) }}</td>
          </ng-container>
        }

        <ng-container matColumnDef="acciones">
          <th mat-header-cell *matHeaderCellDef></th>
          <td mat-cell *matCellDef="let fila" class="acciones">
            <button mat-icon-button [matMenuTriggerFor]="opcionesMenu" aria-label="Acciones">
              <mat-icon>more_vert</mat-icon>
            </button>
            <mat-menu #opcionesMenu="matMenu">
              @for (h of meta.hijos ?? []; track h.ruta) {
                <button mat-menu-item (click)="abrirHijo(fila, h)">
                  <mat-icon>subdirectory_arrow_right</mat-icon><span>{{ h.etiqueta }}</span>
                </button>
              }
              <button mat-menu-item (click)="abrirForm(fila)"><mat-icon>edit</mat-icon><span>Editar</span></button>
              <button mat-menu-item (click)="eliminar(fila)"><mat-icon>delete</mat-icon><span>Eliminar</span></button>
            </mat-menu>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="columnas"></tr>
        <tr mat-row *matRowDef="let fila; columns: columnas"></tr>
        <tr class="mat-row" *matNoDataRow>
          <td class="mat-cell vacio" [attr.colspan]="columnas.length">Sin registros.</td>
        </tr>
      </table>
      <mat-paginator [pageSizeOptions]="[10, 25, 50]" showFirstLastButtons></mat-paginator>
    </div>
  `,
  styles: [`
    .cabecera { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
    .cabecera h2 { margin: 0; }
    .sub { color: #666; font-size: 13px; }
    .espacio { flex: 1; }
    .buscar { width: 320px; max-width: 100%; }
    .tabla { overflow-x: auto; background: #fff; }
    .acciones { width: 56px; text-align: right; }
    .vacio { text-align: center; padding: 24px; color: #777; }
  `]
})
export class ListaComponent implements OnInit {
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ApiService);
  private readonly dialogo = inject(MatDialog);
  private readonly aviso = inject(MatSnackBar);
  private readonly pdf = inject(MenuPdfService);
  private readonly destruir = inject(DestroyRef);

  meta: EntidadMeta = ENTIDADES[0];
  camposLista: Campo[] = [];
  columnas: string[] = [];
  filtro: Record<string, string> = {};
  opciones: Record<string, Fila[]> = {};
  fuente = new MatTableDataSource<Fila>([]);
  cargando = false;
  preparando = false;

  @ViewChild(MatPaginator) set paginador(p: MatPaginator | undefined) {
    if (p) { this.fuente.paginator = p; }
  }

  get padreId(): string | null {
    const p = this.meta.padre;
    return p ? (this.filtro[p.clave] ?? null) : null;
  }

  ngOnInit(): void {
    this.fuente.filterPredicate = (fila, texto) =>
      this.meta.campos.map(c => this.celda(fila, c)).join(' ').toLowerCase().includes(texto);

    combineLatest([this.ruta.data, this.ruta.queryParamMap])
      .pipe(takeUntilDestroyed(this.destruir))
      .subscribe(([datos, query]) => {
        this.meta = metaDe(datos['ruta']);
        this.filtro = {};
        for (const c of this.meta.campos) {
          const valor = query.get(c.prop);
          if (valor !== null) { this.filtro[c.prop] = valor; }
        }
        this.camposLista = this.meta.campos.filter(c => c.enLista !== false);
        this.columnas = [...this.camposLista.map(c => c.prop), 'acciones'];
        this.cargar();
      });
  }

  cargar(): void {
    this.cargando = true;
    const peticiones: Record<string, Observable<Fila[]>> = {
      filas: this.api.listar(this.meta.ruta, this.filtro)
    };
    const referencias = new Set(this.meta.campos.filter(c => c.referencia).map(c => c.referencia as string));
    for (const r of referencias) { peticiones[r] = this.api.listar(r); }

    forkJoin(peticiones).subscribe({
      next: res => {
        this.opciones = res;
        this.fuente.data = res['filas'];
        this.cargando = false;
      },
      error: e => {
        this.cargando = false;
        this.avisar(mensajeError(e));
      }
    });
  }

  celda(fila: Fila, c: Campo): string {
    const v = fila[c.prop];
    if (v === null || v === undefined || v === '') { return ''; }
    switch (c.tipo) {
      case 'dinero': return moneda(Number(v));
      case 'booleano': return v ? 'Si' : 'No';
      case 'fecha': return fechaCorta(String(v));
      case 'referencia': {
        const origen = this.opciones[c.referencia as string]?.find(o => o.Id === v);
        return origen ? metaDe(c.referencia as string).etiqueta(origen) : String(v);
      }
      default: return String(v);
    }
  }

  buscar(evento: Event): void {
    this.fuente.filter = (evento.target as HTMLInputElement).value.trim().toLowerCase();
  }

  abrirForm(fila?: Fila): void {
    const datos: DatosFormulario = {
      meta: this.meta,
      fila: fila ?? null,
      fijos: this.filtro,
      opciones: this.opciones
    };
    this.dialogo
      .open(FormularioComponent, { width: '560px', data: datos })
      .afterClosed()
      .subscribe(guardado => {
        if (guardado) { this.cargar(); }
      });
  }

  eliminar(fila: Fila): void {
    if (!window.confirm('Eliminar este registro?')) { return; }
    this.api.eliminar(this.meta.ruta, fila.Id as number).subscribe({
      next: () => {
        this.avisar('Registro eliminado.');
        this.cargar();
      },
      error: e => this.avisar(mensajeError(e))
    });
  }

  abrirHijo(fila: Fila, hijo: Hijo): void {
    this.router.navigate(['/', hijo.ruta], { queryParams: { [hijo.clave]: fila.Id } });
  }

  volver(): void {
    if (this.meta.padre) { this.router.navigate(['/', this.meta.padre.ruta]); }
  }

  async imprimirMenu(): Promise<void> {
    await this.ejecutar(() => this.pdf.imprimir());
  }

  async descargarMenu(): Promise<void> {
    await this.ejecutar(() => this.pdf.descargar());
  }

  private async ejecutar(accion: () => Promise<void>): Promise<void> {
    this.preparando = true;
    try {
      await accion();
    } catch {
      this.avisar('No se pudo preparar el PDF.');
    } finally {
      this.preparando = false;
    }
  }

  private avisar(texto: string): void {
    this.aviso.open(texto, 'Cerrar', { duration: 6000 });
  }
}
