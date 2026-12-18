import { Injectable, inject } from '@angular/core';
import { jsPDF } from 'jspdf';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../core/api.service';
import { Plato, construirMenu } from './menu-pdf.builder';

const nombreArchivo = (): string => `Menu-${new Date().toISOString().slice(0, 10)}.pdf`;

@Injectable({ providedIn: 'root' })
export class MenuPdfService {
  private readonly api = inject(ApiService);

  async imprimir(): Promise<void> {
    const ventana = window.open('', '_blank');
    try {
      const doc = await this.documento();
      doc.autoPrint();
      const url = String(doc.output('bloburl'));
      if (ventana) {
        ventana.location.href = url;
      } else {
        doc.save(nombreArchivo());
      }
    } catch (e) {
      ventana?.close();
      throw e;
    }
  }

  async descargar(): Promise<void> {
    const doc = await this.documento();
    doc.save(nombreArchivo());
  }

  private async documento(): Promise<jsPDF> {
    const platos = await firstValueFrom(this.api.listar<Plato>('menu'));
    return construirMenu(platos);
  }
}
