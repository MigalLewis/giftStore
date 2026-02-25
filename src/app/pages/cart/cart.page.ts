import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart.service';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.page.html'
})
export class CartPageComponent {
  cart = inject(CartService);
  router = inject(Router);

  goCheckout() {
    if (this.cart.totalQty() < 1) return;
    this.router.navigateByUrl('/checkout');
  }
}
