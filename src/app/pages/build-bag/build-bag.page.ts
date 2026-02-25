import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { combineLatest, map, startWith } from 'rxjs';
import { CatalogService } from '../../services/catalog.service';
import { PricingService } from '../../services/pricing.service';
import { CartService } from '../../services/cart.service';
import { BuildBagConfig } from '../../models/catalog.models';

@Component({
  selector: 'app-build-bag-page',
  standalone: true,
  imports: [CommonModule, RouterLink, ReactiveFormsModule],
  templateUrl: './build-bag.page.html'
})
export class BuildBagPageComponent {
  fb = inject(FormBuilder);
  catalog = inject(CatalogService);
  pricing = inject(PricingService);
  cart = inject(CartService);
  router = inject(Router);

  form = this.fb.group({
    bagSize: ['MEDIUM', Validators.required],
    perfumeId: ['', Validators.required],
    vinylName: [''],
    vinylMsg: [''],
    vinylColor: ['GOLD'],
    extras: [[] as string[]],
    notes: ['']
  });

  vm$ = combineLatest([
    this.catalog.perfumes$(),
    this.catalog.extras$(),
    this.form.valueChanges.pipe(startWith(this.form.value))
  ]).pipe(
    map(([perfumes, extras, v]) => {
      const p = perfumes.filter(x => x.inStock);
      const ex = extras.filter(x => x.active);
      const selectedPerfume = p.find(x => x.id === v.perfumeId);
      const selectedExtras = ex.filter(e => (v.extras ?? []).includes(e.id));
      const cfg: BuildBagConfig = {
        bagSize: (v.bagSize as any) ?? 'MEDIUM',
        perfumeId: v.perfumeId ?? '',
        extras: (v.extras ?? []) as string[],
        personalization: {
          name: v.vinylName ?? '',
          message: v.vinylMsg ?? '',
          vinylColor: (v.vinylColor as any) ?? 'GOLD'
        },
        notes: v.notes ?? ''
      };
      const price = this.pricing.calculateCustom(cfg, selectedPerfume, selectedExtras);
      return { perfumes: p, extras: ex, selectedPerfume, selectedExtras, cfg, price };
    })
  );

  toggleExtra(current: string[] | null | undefined, id: string): string[] {
    const set = new Set(current ?? []);
    if (set.has(id)) set.delete(id); else set.add(id);
    return Array.from(set);
  }

  addToCart(vm: any) {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const title = vm.selectedPerfume ? `Custom: ${vm.selectedPerfume.name} Gift Bag` : 'Custom Gift Bag';
    this.cart.add({
      id: `custom:${Date.now()}`,
      type: 'CUSTOM',
      title,
      config: vm.cfg,
      price: vm.price
    }, 1);
    this.router.navigateByUrl('/cart');
  }
}
