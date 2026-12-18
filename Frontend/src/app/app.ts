import { Component } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ENTIDADES } from './core/entidades';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatSidenavModule, MatListModule, MatIconModule],
  template: `
    <mat-toolbar color="primary">
      <mat-icon>restaurant</mat-icon>
      <span class="titulo">Sistema de Gestion de Restaurantes</span>
    </mat-toolbar>
    <mat-sidenav-container class="contenedor">
      <mat-sidenav mode="side" opened class="lateral">
        <mat-nav-list>
          @for (m of entidades; track m.ruta) {
            <a mat-list-item [routerLink]="['/', m.ruta]" routerLinkActive="activo">
              <mat-icon matListItemIcon>{{ m.icono }}</mat-icon>
              <span matListItemTitle>{{ m.titulo }}</span>
            </a>
          }
        </mat-nav-list>
      </mat-sidenav>
      <mat-sidenav-content class="contenido">
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .titulo { margin-left: 12px; }
    .contenedor { height: calc(100vh - 64px); }
    .lateral { width: 230px; }
    .contenido { padding: 24px; }
    .activo { background: rgba(0, 0, 0, 0.08); }
  `]
})
export class App {
  readonly entidades = ENTIDADES;
}
