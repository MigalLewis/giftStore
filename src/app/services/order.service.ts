import { Injectable } from '@angular/core';
import { CartItem } from '../models/catalog.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  buildWhatsAppMessage(opts: {
    customerName: string;
    phone: string;
    address?: string;
    notes?: string;
    items: CartItem[];
    total: number;
  }): string {
    const lines: string[] = [];
    lines.push('🛍️ *Perfume Gift Bag Order*');
    lines.push(`Name: ${opts.customerName}`);
    lines.push(`Phone: ${opts.phone}`);
    if (opts.address?.trim()) lines.push(`Address: ${opts.address}`);
    if (opts.notes?.trim()) lines.push(`Notes: ${opts.notes}`);
    lines.push('');
    lines.push('*Items:*');
    for (const it of opts.items) {
      const p = it.config.personalization;
      const pers = (p?.name || p?.message) ? ` (Vinyl: ${[p?.name, p?.message].filter(Boolean).join(' / ')})` : '';
      lines.push(`- ${it.qty}x ${it.title} — R${it.price}${pers}`);
    }
    lines.push('');
    lines.push(`*Total: R${opts.total}*`);
    return lines.join('\n');
  }

  openWhatsApp(number: string, message: string) {
    const clean = number.replace(/\D/g, '');
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  }
}
