import { Routes } from '@angular/router';
import { HomePageComponent } from './pages/home/home.page';
import { ReadyShelfPageComponent } from './pages/ready-shelf/ready-shelf.page';
import { BuildBagPageComponent } from './pages/build-bag/build-bag.page';
import { CartPageComponent } from './pages/cart/cart.page';
import { CheckoutPageComponent } from './pages/checkout/checkout.page';
import { AdminLoginPageComponent } from './pages/admin-login/admin-login.page';
import { AdminUploadPageComponent } from './pages/admin-upload/admin-upload.page';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
  { path: '', component: HomePageComponent },
  { path: 'ready', component: ReadyShelfPageComponent },
  { path: 'build', component: BuildBagPageComponent },
  { path: 'cart', component: CartPageComponent },
  { path: 'checkout', component: CheckoutPageComponent },
  { path: 'admin', component: AdminLoginPageComponent },
  { path: 'admin/upload', component: AdminUploadPageComponent, canActivate: [adminGuard] },
  { path: '**', redirectTo: '' }
];
