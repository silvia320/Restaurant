import { jsPDF } from 'jspdf';
import { moneda } from '../core/formatos';

type Rgb = [number, number, number];

export interface Plato {
  Nombre: string;
  Descripcion?: string | null;
  Precio: number;
  Disponible?: boolean | null;
}

export const RESTAURANTE = {
  nombre: 'RESTAURANTE SILVIA SUAREZ',
  lema: 'Cocina casera de todos los dias',
  direccion: 'Direccion Atuntaqui, Ibarra, Ecuador',
  contacto: 'Tel. 099 999 9999',
};

const VINO: Rgb = [122, 31, 52];
const DORADO: Rgb = [176, 141, 87];
const GRIS: Rgb = [100, 100, 104];
const LINEA: Rgb = [190, 184, 172];
const TINTA: Rgb = [34, 30, 28];
const MARGEN = 22;

function portada(doc: jsPDF, ancho: number): number {
  const centro = ancho / 2;
  doc.setFillColor(...VINO);
  doc.rect(0, 0, ancho, 8, 'F');

  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(...VINO);
  doc.text(RESTAURANTE.nombre, centro, 28, { align: 'center' });

  doc.setFont('times', 'italic');
  doc.setFontSize(11);
  doc.setTextColor(...GRIS);
  doc.text(RESTAURANTE.lema, centro, 35, { align: 'center' });

  doc.setDrawColor(...DORADO);
  doc.setLineWidth(0.6);
  doc.line(centro - 30, 41, centro + 30, 41);

  doc.setFont('times', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...TINTA);
  doc.text('NUESTRO MENU', centro, 52, { align: 'center' });

  return 66;
}

function cinta(doc: jsPDF, ancho: number): number {
  doc.setFillColor(...VINO);
  doc.rect(0, 0, ancho, 6, 'F');
  return 22;
}

function pie(doc: jsPDF): void {
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  const paginas = doc.getNumberOfPages();
  for (let p = 1; p <= paginas; p++) {
    doc.setPage(p);
    doc.setDrawColor(...DORADO);
    doc.setLineWidth(0.3);
    doc.line(MARGEN, alto - 16, ancho - MARGEN, alto - 16);
    doc.setFont('times', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...GRIS);
    doc.text(`${RESTAURANTE.direccion}  |  ${RESTAURANTE.contacto}`, ancho / 2, alto - 10, { align: 'center' });
    if (paginas > 1) {
      doc.text(`${p} / ${paginas}`, ancho - MARGEN, alto - 10, { align: 'right' });
    }
  }
}

export function construirMenu(items: Plato[]): jsPDF {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  const derecha = ancho - MARGEN;
  const limite = alto - 24;
  const platos = items
    .filter(m => m.Disponible !== false)
    .sort((a, b) => a.Nombre.localeCompare(b.Nombre, 'es'));

  let y = portada(doc, ancho);

  if (!platos.length) {
    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(...GRIS);
    doc.text('No hay platos disponibles por ahora.', ancho / 2, y + 10, { align: 'center' });
  }

  for (const plato of platos) {
    const precio = moneda(plato.Precio);
    const descripcion = plato.Descripcion
      ? (doc.splitTextToSize(plato.Descripcion, ancho - 2 * MARGEN - 24) as string[])
      : [];
    const altura = 6 + descripcion.length * 4.6 + 7;

    if (y + altura > limite) {
      doc.addPage();
      y = cinta(doc, ancho);
    }

    doc.setFont('times', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(...TINTA);
    doc.text(plato.Nombre, MARGEN, y);
    const finNombre = MARGEN + doc.getTextWidth(plato.Nombre) + 2;

    doc.setTextColor(...VINO);
    doc.text(precio, derecha, y, { align: 'right' });
    const inicioPrecio = derecha - doc.getTextWidth(precio) - 2;

    if (inicioPrecio > finNombre) {
      doc.setDrawColor(...LINEA);
      doc.setLineWidth(0.3);
      doc.setLineDashPattern([0.3, 1.2], 0);
      doc.line(finNombre, y, inicioPrecio, y);
      doc.setLineDashPattern([], 0);
    }

    if (descripcion.length) {
      doc.setFont('times', 'italic');
      doc.setFontSize(10);
      doc.setTextColor(...GRIS);
      doc.text(descripcion, MARGEN, y + 5.5);
    }

    y += 6 + descripcion.length * 4.6 + 7;
  }

  pie(doc);
  return doc;
}
