import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AdminImportService } from '../../services/admin-import.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-admin-upload-page',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './admin-upload.page.html'
})
export class AdminUploadPageComponent {
  importer = inject(AdminImportService);
  auth = inject(AuthService);

  loading = signal(false);
  result = signal<string | null>(null);
  error = signal<string | null>(null);

  async onFilePicked(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.loading.set(true);
    this.result.set(null);
    this.error.set(null);

    try {
      const res = await this.importer.importExcel(file);
      this.result.set(`✅ Updated: perfumes=${res.perfumes}, extras=${res.extras}, ready=${res.readyMadeGifts}`);
    } catch (e: any) {
      this.error.set(e?.message ?? 'Import failed');
    } finally {
      this.loading.set(false);
      input.value = '';
    }
  }

  async logout() {
    await this.auth.logout();
  }
}
