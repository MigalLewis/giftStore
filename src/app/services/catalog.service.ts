import { Injectable, inject } from '@angular/core';
import { Firestore, collection, collectionData, doc, docData } from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { ExtraDoc, PerfumeDoc, ReadyGiftDoc } from '../models/catalog.models';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private fs = inject(Firestore);

  perfumes$(): Observable<PerfumeDoc[]> {
    return collectionData(collection(this.fs, 'perfumes'), { idField: 'id' }) as any;
  }

  extras$(): Observable<ExtraDoc[]> {
    return collectionData(collection(this.fs, 'extras'), { idField: 'id' }) as any;
  }

  readyGifts$(): Observable<ReadyGiftDoc[]> {
    return collectionData(collection(this.fs, 'readyMadeGifts'), { idField: 'id' }) as any;
  }

  settings$(): Observable<any> {
    return docData(doc(this.fs, 'settings/store'));
  }
}
