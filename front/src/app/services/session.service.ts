import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/** Single source of truth for the logged-in user (localStorage 'token' => { fullName, id, email }) */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private platformId = inject(PLATFORM_ID);

  /** Parsed token content, or null if not logged in / unreadable */
  getUser(): Record<string, any> | null {
    if (!isPlatformBrowser(this.platformId)) return null;

    const raw = localStorage.getItem('token') ?? sessionStorage.getItem('token');
    if (!raw) return null;

    return this.parseToken(raw);
  }

  getUserId(): number | null {
    const data = this.getUser();
    if (!data) return null;

    const id = Number(data['id'] ?? data['userId'] ?? data['user']?.id ?? data['sub']);
    return Number.isFinite(id) && id > 0 ? id : null;
  }

  getFullName(): string {
    const data = this.getUser();
    return data?.['fullName'] ?? data?.['name'] ?? '';
  }

  getEmail(): string {
    const data = this.getUser();
    return data?.['email'] ?? data?.['sub'] ?? '';
  }

  setToken(token: string): void {
    if (isPlatformBrowser(this.platformId)) localStorage.setItem('token', token);
  }

  clear(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    localStorage.removeItem('token');
    sessionStorage.removeItem('token');
  }

  private parseToken(raw: string): Record<string, any> | null {
    let value: any = raw;

    // JSON, possibly double-encoded
    for (let i = 0; i < 2 && typeof value === 'string'; i++) {
      try { value = JSON.parse(value); } catch { break; }
    }
    if (value && typeof value === 'object') return value;

    // JWT (UTF-8 safe, so names with accents work)
    if (typeof value === 'string' && value.split('.').length === 3) {
      try {
        const payload = value.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        const json = decodeURIComponent(
          atob(payload)
            .split('')
            .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        return JSON.parse(json);
      } catch { /* ignore */ }
    }
    return null;
  }
}