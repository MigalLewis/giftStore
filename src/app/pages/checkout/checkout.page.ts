import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../services/catalog.service';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './checkout.page.html'
})
export class CheckoutPageComponent {
  fb = inject(FormBuilder);
  catalog = inject(CatalogService);
  cart = inject(CartService);
  orders = inject(OrderService);

  form = this.fb.group({
    customerName: ['', Validators.required],
    phone: ['', Validators.required],
    address: [''],
    notes: ['']
  });

  async sendWhatsApp() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const settings = await firstValueFrom(this.catalog.settings$());
    const whatsappNumber = settings?.whatsappNumber ?? '';
    if (!whatsappNumber) {
      alert('Admin must set WhatsApp number in Firestore: settings/store.whatsappNumber');
      return;
    }

    const msg = this.orders.buildWhatsAppMessage({
      customerName: this.form.value.customerName ?? '',
      phone: this.form.value.phone ?? '',
      address: this.form.value.address ?? '',
      notes: this.form.value.notes ?? '',
      items: this.cart.items(),
      total: this.cart.totalPrice()
    });

    this.orders.openWhatsApp(whatsappNumber, msg);
  }
}
