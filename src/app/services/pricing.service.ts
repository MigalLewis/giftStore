import { Injectable } from '@angular/core';
import { BagSize, BuildBagConfig, ExtraDoc, PerfumeDoc } from '../models/catalog.models';

@Injectable({ providedIn: 'root' })
export class PricingService {
  bagBase(size: BagSize): number {
    if (size === 'SMALL') return 20;
    if (size === 'MEDIUM') return 30;
    return 40;
  }

  vinylFee(cfg: BuildBagConfig): number {
    const p = cfg.personalization;
    return (p?.name?.trim() || p?.message?.trim()) ? 15 : 0;
  }

  calculateCustom(cfg: BuildBagConfig, perfume: PerfumeDoc | undefined, extras: ExtraDoc[]): number {
    const perfumePrice = perfume?.price ?? 0;
    const extrasTotal = extras.reduce((sum, e) => sum + (e.price ?? 0), 0);
    return this.bagBase(cfg.bagSize) + this.vinylFee(cfg) + perfumePrice + extrasTotal;
  }
}
