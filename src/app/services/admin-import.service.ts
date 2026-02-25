import { Injectable, inject } from '@angular/core';
import { Firestore, writeBatch, doc } from '@angular/fire/firestore';
import * as XLSX from 'xlsx';

type BagSize = 'SMALL'|'MEDIUM'|'LARGE';

@Injectable({ providedIn: 'root' })
export class AdminImportService {
  private fs = inject(Firestore);

  async importExcel(file: File) {
    const data = await file.arrayBuffer();
    const wb = XLSX.read(data, { type: 'array' });

    const perfumes = this.readSheet(wb, 'perfumes');
    const extras = this.readSheet(wb, 'extras');
    const ready = this.readSheet(wb, 'readyMadeGifts');

    this.requireColumns(perfumes, ['id','name','sizeMl','price','inStock'], 'perfumes');
    this.requireColumns(extras, ['id','type','name','price','active'], 'extras');
    this.requireColumns(ready, ['id','title','perfumeId','bagSize','extrasIds','basePrice','active'], 'readyMadeGifts');

    const now = new Date();

    await this.batchUpsert('perfumes', perfumes.map((p: any) => ({
      id: String(p.id).trim(),
      name: String(p.name).trim(),
      sizeMl: Number(p.sizeMl),
      price: Number(p.price),
      inStock: this.toBool(p.inStock),
      updatedAt: now
    })));

    await this.batchUpsert('extras', extras.map((e: any) => ({
      id: String(e.id).trim(),
      type: String(e.type).trim(),
      name: String(e.name).trim(),
      price: Number(e.price),
      active: this.toBool(e.active),
      updatedAt: now
    })));

    await this.batchUpsert('readyMadeGifts', ready.map((r: any) => ({
      id: String(r.id).trim(),
      title: String(r.title).trim(),
      description: String(r.description ?? '').trim(),
      perfumeId: String(r.perfumeId).trim(),
      bagSize: String(r.bagSize).trim() as BagSize,
      extrasIds: String(r.extrasIds).split(',').map((x: string) => x.trim()).filter(Boolean),
      basePrice: Number(r.basePrice),
      active: this.toBool(r.active),
      updatedAt: now
    })));

    return { perfumes: perfumes.length, extras: extras.length, readyMadeGifts: ready.length };
  }

  private readSheet(wb: XLSX.WorkBook, name: string): any[] {
    const ws = wb.Sheets[name];
    if (!ws) return [];
    return XLSX.utils.sheet_to_json(ws, { defval: '' });
  }

  private requireColumns(rows: any[], cols: string[], sheet: string) {
    if (!rows.length) throw new Error(`Sheet "${sheet}" is empty or missing.`);
    const keys = Object.keys(rows[0] ?? {});
    const missing = cols.filter(c => !keys.includes(c));
    if (missing.length) throw new Error(`Sheet "${sheet}" missing columns: ${missing.join(', ')}`);
  }

  private toBool(v: any): boolean {
    if (typeof v === 'boolean') return v;
    const s = String(v).trim().toLowerCase();
    return s === 'true' || s === 'yes' || s === '1';
  }

  private async batchUpsert(collectionName: string, rows: any[]) {
    const chunkSize = 450;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const batch = writeBatch(this.fs);
      for (const item of chunk) {
        const ref = doc(this.fs, `${collectionName}/${item.id}`);
        batch.set(ref, item, { merge: true });
      }
      await batch.commit();
    }
  }
}
