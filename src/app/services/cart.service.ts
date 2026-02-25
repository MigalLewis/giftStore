import { Injectable, signal, computed } from '@angular/core';
import { CartItem } from '../models/catalog.models';

const KEY = 'pgb_cart_v1';

@Injectable({ providedIn: 'root' })
export class CartService {
  private itemsSig = signal<CartItem[]>(this.load());

  items = this.itemsSig.asReadonly();
  totalQty = computed(() => this.itemsSig().reduce((s, i) => s + i.qty, 0));
  totalPrice = computed(() => this.itemsSig().reduce((s, i) => s + i.qty * i.price, 0));

  add(item: Omit<CartItem, 'qty'>, qty = 1) {
    const items = [...this.itemsSig()];
    const existing = items.find(i => i.id === item.id);
    if (existing) existing.qty += qty;
    else items.push({ ...item, qty });
    this.itemsSig.set(items);
    this.persist();
  }

  updateQty(id: string, qty: number) {
    const items = this.itemsSig().map(i => i.id === id ? { ...i, qty: Math.max(1, qty) } : i);
    this.itemsSig.set(items);
    this.persist();
  }

  remove(id: string) {
    this.itemsSig.set(this.itemsSig().filter(i => i.id !== id));
    this.persist();
  }

  clear() {
    this.itemsSig.set([]);
    this.persist();
  }

  private persist() {
    localStorage.setItem(KEY, JSON.stringify(this.itemsSig()));
  }

  private load(): CartItem[] {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }
}
