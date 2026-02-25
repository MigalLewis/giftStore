import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { combineLatest, map } from 'rxjs';
import { CatalogService } from '../../services/catalog.service';
import { CartService } from '../../services/cart.service';
import { BuildBagConfig, ReadyGiftDoc } from '../../models/catalog.models';
import { PricingService } from '../../services/pricing.service';

@Component({
  selector: 'app-ready-shelf-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './ready-shelf.page.html'
})
export class ReadyShelfPageComponent {
  catalog = inject(CatalogService);
  cart = inject(CartService);
  pricing = inject(PricingService);

  vm$ = combineLatest([
    this.catalog.readyGifts$(),
    this.catalog.perfumes$(),
    this.catalog.extras$()
  ]).pipe(
    map(([gifts, perfumes, extras]) => {
      const activeGifts = (gifts ?? []).filter(g => g.active);
      return activeGifts.map(g => {
        const perfume = perfumes.find(p => p.id === g.perfumeId);
        const giftExtras = extras.filter(e => g.extrasIds.includes(e.id) && e.active);
        const computedPrice = this.pricing.calculateCustom(
          { bagSize: g.bagSize, perfumeId: g.perfumeId, extras: g.extrasIds, personalization: {} },
          perfume,
          giftExtras
        );
        const price = g.basePrice && g.basePrice > 0 ? g.basePrice : computedPrice;
        return { g, perfume, giftExtras, price };
      });
    })
  );

  addReady(g: ReadyGiftDoc, price: number) {
    const cfg: BuildBagConfig = {
      bagSize: g.bagSize,
      perfumeId: g.perfumeId,
      extras: g.extrasIds,
      personalization: {}
    };
    this.cart.add({
      id: `ready:${g.id}`,
      type: 'READY',
      title: g.title,
      config: cfg,
      price
    }, 1);
  }

  getExtras(item: any) {
    return item.giftExtras.map((e:any) => e.name).join(', ');
  }
}
