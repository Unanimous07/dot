import { Injectable, signal } from '@angular/core';

type Translations = { [key: string]: string };

@Injectable({ providedIn: 'root' })
export class TranslationService {
  private lang = signal('en');
  private data: Record<string, Translations> = {};
  private loaded = new Set<string>();
  private version = signal(0);

  constructor() {
    // Do not fetch translations on the server side. Loading will be
    // performed in the browser when setLanguage is called.
  }

  currentLang() {
    return this.lang();
  }

  async setLanguage(code: string) {
    this.lang.set(code);
    if (typeof window === 'undefined') return; // avoid server-side fetch
    if (!this.loaded.has(code)) {
      await this.load(code);
    }
    this.version.set(this.version() + 1);
  }

  translate(key: string): string {
    this.version();
    const code = this.lang();
    return this.data[code]?.[key] ?? this.data['en']?.[key] ?? key;
  }

  async load(code: string) {
    try {
      const url = `${window.location.origin}/assets/i18n/${code}.json`;
      const resp = await fetch(url);
      if (!resp.ok) return;
      const json = await resp.json();
      this.data[code] = json;
      this.loaded.add(code);
    } catch (e) {
      console.warn('Could not load translations for', code, e);
    }
  }
}
