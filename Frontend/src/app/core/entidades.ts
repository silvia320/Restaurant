import { fechaCorta } from './formatos';

export type Fila = { Id?: number; [clave: string]: any };

export type TipoCampo = 'texto' | 'area' | 'numero' | 'dinero' | 'booleano' | 'fecha' | 'referencia' | 'opciones';

export interface Campo {
  prop: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  largo?: number;
  min?: number;
  email?: boolean;
  referencia?: string;
  opciones?: string[];
  copiar?: Record<string, string>;
  enForm?: boolean;
  enLista?: boolean;
  porDefecto?: string | number | boolean | null;
}

export interface Hijo {
  etiqueta: string;
  ruta: string;
  clave: string;
}

export interface Padre {
  ruta: string;
  clave: string;
  etiqueta: string;
}

export interface EntidadMeta {
  ruta: string;
  titulo: string;
  singular: string;
  icono: string;
  campos: Campo[];
  hijos?: Hijo[];
  padre?: Padre;
  etiqueta: (fila: Fila) => string;
}

export const ESTADOS_ORDEN = ['PENDIENTE', 'PREPARANDO', 'SERVIDA', 'PAGADA', 'CANCELADA'];

export const ENTIDADES: EntidadMeta[] = [
  {
    ruta: 'menu',
    titulo: 'Menus',
    singular: 'Menu',
    icono: 'restaurant_menu',
    campos: [
      { prop: 'Nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, largo: 100 },
      { prop: 'Descripcion', etiqueta: 'Descripcion', tipo: 'area', largo: 250 },
      { prop: 'Precio', etiqueta: 'Precio', tipo: 'dinero', requerido: true, min: 0 },
      { prop: 'Disponible', etiqueta: 'Disponible', tipo: 'booleano', porDefecto: true }
    ],
    etiqueta: f => String(f['Nombre'])
  },
  {
    ruta: 'cliente',
    titulo: 'Clientes',
    singular: 'Cliente',
    icono: 'people',
    campos: [
      { prop: 'Nombre', etiqueta: 'Nombre', tipo: 'texto', requerido: true, largo: 80 },
      { prop: 'Apellido', etiqueta: 'Apellido', tipo: 'texto', requerido: true, largo: 80 },
      { prop: 'Email', etiqueta: 'Email', tipo: 'texto', requerido: true, largo: 120, email: true },
      { prop: 'Telefono', etiqueta: 'Telefono', tipo: 'texto', largo: 20 }
    ],
    hijos: [{ etiqueta: 'Ordenes', ruta: 'orden', clave: 'ClienteId' }],
    etiqueta: f => `${f['Nombre']} ${f['Apellido']}`
  },
  {
    ruta: 'orden',
    titulo: 'Ordenes',
    singular: 'Orden',
    icono: 'receipt_long',
    campos: [
      { prop: 'ClienteId', etiqueta: 'Cliente', tipo: 'referencia', referencia: 'cliente', requerido: true },
      { prop: 'Fecha', etiqueta: 'Fecha', tipo: 'fecha', requerido: true },
      { prop: 'Estado', etiqueta: 'Estado', tipo: 'opciones', opciones: ESTADOS_ORDEN, requerido: true, porDefecto: 'PENDIENTE' },
      { prop: 'Total', etiqueta: 'Total', tipo: 'dinero', enForm: false }
    ],
    hijos: [{ etiqueta: 'Detalle', ruta: 'orden-detalle', clave: 'OrdenId' }],
    padre: { ruta: 'cliente', clave: 'ClienteId', etiqueta: 'Cliente' },
    etiqueta: f => `#${f.Id} - ${fechaCorta(f['Fecha'])} - ${f['Estado']}`
  },
  {
    ruta: 'orden-detalle',
    titulo: 'Detalle de ordenes',
    singular: 'Linea de orden',
    icono: 'list_alt',
    campos: [
      { prop: 'OrdenId', etiqueta: 'Orden', tipo: 'referencia', referencia: 'orden', requerido: true },
      { prop: 'MenuId', etiqueta: 'Plato', tipo: 'referencia', referencia: 'menu', requerido: true, copiar: { PrecioUnitario: 'Precio' } },
      { prop: 'Cantidad', etiqueta: 'Cantidad', tipo: 'numero', requerido: true, min: 1, porDefecto: 1 },
      { prop: 'PrecioUnitario', etiqueta: 'Precio unitario', tipo: 'dinero', requerido: true, min: 0 },
      { prop: 'Subtotal', etiqueta: 'Subtotal', tipo: 'dinero', enForm: false }
    ],
    padre: { ruta: 'orden', clave: 'OrdenId', etiqueta: 'Orden' },
    etiqueta: f => `Linea ${f.Id}`
  }
];

export function metaDe(ruta: string): EntidadMeta {
  const meta = ENTIDADES.find(m => m.ruta === ruta);
  if (!meta) { throw new Error(`Entidad desconocida: ${ruta}`); }
  return meta;
}
