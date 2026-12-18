import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { ApiService } from '../core/api.service';
import { Campo, EntidadMeta, Fila, metaDe } from '../core/entidades';
import { mensajeError } from '../core/errores';
import { hoy, moneda } from '../core/formatos';

export interface DatosFormulario {
  meta: EntidadMeta;
  fila: Fila | null;
  fijos: Record<string, string>;
  opciones: Record<string, Fila[]>;
}

@Component({
  selector: 'app-formulario',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ datos.fila ? 'Editar' : 'Nuevo' }} {{ meta.singular.toLowerCase() }}</h2>
    <form [formGroup]="form" (ngSubmit)="guardar()" novalidate>
      <mat-dialog-content>
        <div class="cuadricula">
          @for (c of campos; track c.prop) {
            @switch (c.tipo) {
              @case ('booleano') {
                <mat-checkbox class="completo" [formControlName]="c.prop">{{ c.etiqueta }}</mat-checkbox>
              }
              @case ('referencia') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <mat-select [formControlName]="c.prop">
                    @for (o of opcionesDe(c); track o.Id) {
                      <mat-option [value]="o.Id">{{ etiquetaDe(c, o) }}</mat-option>
                    }
                  </mat-select>
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @case ('opciones') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <mat-select [formControlName]="c.prop">
                    @for (o of c.opciones ?? []; track o) {
                      <mat-option [value]="o">{{ o }}</mat-option>
                    }
                  </mat-select>
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @case ('area') {
                <mat-form-field appearance="outline" class="completo">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <textarea matInput rows="3" [formControlName]="c.prop"></textarea>
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @case ('fecha') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <input matInput type="date" [formControlName]="c.prop">
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @case ('numero') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <input matInput type="number" step="1" [formControlName]="c.prop">
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @case ('dinero') {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <input matInput type="number" step="0.01" [formControlName]="c.prop">
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
              @default {
                <mat-form-field appearance="outline">
                  <mat-label>{{ c.etiqueta }}</mat-label>
                  <input matInput type="text" [formControlName]="c.prop">
                  <mat-error>{{ error(c) }}</mat-error>
                </mat-form-field>
              }
            }
          }
        </div>
        @if (subtotal !== null) {
          <div class="resumen">Subtotal <strong>{{ moneda(subtotal) }}</strong></div>
        }
        @if (mensaje) {
          <p class="error">{{ mensaje }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" (click)="cancelar()">Cancelar</button>
        <button mat-flat-button type="submit" [disabled]="guardando">Guardar</button>
      </mat-dialog-actions>
    </form>
  `,
  styles: [`
    .cuadricula { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 16px; padding-top: 8px; }
    .cuadricula mat-form-field { width: 100%; }
    .completo { grid-column: 1 / -1; }
    .resumen { display: flex; gap: 12px; justify-content: flex-end; align-items: baseline; padding-top: 8px; border-top: 1px solid #e0e0e0; color: #666; }
    .resumen strong { font-size: 16px; color: #222; }
    .error { color: #b3261e; margin: 8px 0 0; }
  `]
})
export class FormularioComponent {
  readonly datos = inject<DatosFormulario>(MAT_DIALOG_DATA);
  private readonly ref = inject<MatDialogRef<FormularioComponent, boolean>>(MatDialogRef);
  private readonly api = inject(ApiService);

  readonly meta = this.datos.meta;
  readonly campos = this.meta.campos.filter(c => c.enForm !== false);
  readonly moneda = moneda;
  readonly form: FormGroup;
  guardando = false;
  mensaje = '';

  constructor() {
    const controles: Record<string, FormControl> = {};
    for (const c of this.campos) {
      const validadores: ValidatorFn[] = [];
      if (c.requerido) { validadores.push(Validators.required); }
      if (c.largo) { validadores.push(Validators.maxLength(c.largo)); }
      if (c.min !== undefined) { validadores.push(Validators.min(c.min)); }
      if (c.email) { validadores.push(Validators.email); }
      controles[c.prop] = new FormControl(this.valorInicial(c), validadores);
    }
    this.form = new FormGroup(controles);

    for (const c of this.campos.filter(x => x.copiar && x.referencia)) {
      this.form.controls[c.prop].valueChanges.subscribe(id => {
        const origen = this.opcionesDe(c).find(o => o.Id === id);
        if (!origen) { return; }
        const cambios: Record<string, unknown> = {};
        for (const [destino, desde] of Object.entries(c.copiar as Record<string, string>)) {
          cambios[destino] = origen[desde];
        }
        this.form.patchValue(cambios);
      });
    }
  }

  get subtotal(): number | null {
    if (this.meta.ruta !== 'orden-detalle') { return null; }
    const v = this.form.getRawValue();
    return Math.round(((v['Cantidad'] ?? 0) * (v['PrecioUnitario'] ?? 0) + Number.EPSILON) * 100) / 100;
  }

  opcionesDe(c: Campo): Fila[] {
    return this.datos.opciones[c.referencia as string] ?? [];
  }

  etiquetaDe(c: Campo, fila: Fila): string {
    return metaDe(c.referencia as string).etiqueta(fila);
  }

  error(c: Campo): string {
    const e = this.form.controls[c.prop].errors;
    if (!e) { return ''; }
    if (e['required']) { return 'Campo obligatorio'; }
    if (e['email']) { return 'Correo no valido'; }
    if (e['min']) { return `Valor minimo ${c.min}`; }
    if (e['maxlength']) { return `Maximo ${c.largo} caracteres`; }
    return 'Valor no valido';
  }

  cancelar(): void {
    this.ref.close(false);
  }

  guardar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) { return; }

    const valores = this.form.getRawValue() as Record<string, unknown>;
    for (const c of this.campos) {
      if ((c.tipo === 'texto' || c.tipo === 'area') && valores[c.prop] === '') {
        valores[c.prop] = null;
      }
    }

    this.guardando = true;
    this.mensaje = '';
    const cuerpo: Fila = { ...(this.datos.fila ?? {}), ...valores };
    const id = this.datos.fila?.Id;
    const peticion = id
      ? this.api.actualizar(this.meta.ruta, id, cuerpo)
      : this.api.crear(this.meta.ruta, cuerpo);

    peticion.subscribe({
      next: () => this.ref.close(true),
      error: e => {
        this.mensaje = mensajeError(e);
        this.guardando = false;
      }
    });
  }

  private valorInicial(c: Campo): unknown {
    const fila = this.datos.fila;
    if (fila && fila[c.prop] !== undefined && fila[c.prop] !== null) {
      return c.tipo === 'fecha' ? String(fila[c.prop]).slice(0, 10) : fila[c.prop];
    }
    const fijo = this.datos.fijos[c.prop];
    if (fijo !== undefined && (c.tipo === 'referencia' || c.tipo === 'numero')) {
      return Number(fijo);
    }
    if (c.tipo === 'fecha') { return hoy(); }
    if (c.porDefecto !== undefined) { return c.porDefecto; }
    return c.tipo === 'booleano' ? false : null;
  }
}
