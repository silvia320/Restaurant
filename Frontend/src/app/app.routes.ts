import { Routes } from '@angular/router';
import { ENTIDADES } from './core/entidades';
import { ListaComponent } from './features/lista';

export const rutas: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'menu' },
  ...ENTIDADES.map(m => ({ path: m.ruta, component: ListaComponent, data: { ruta: m.ruta } })),
  { path: '**', redirectTo: 'menu' }
];
