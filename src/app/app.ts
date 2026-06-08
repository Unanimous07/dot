import { Component, signal, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslationService } from './translation.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('dot');

  constructor(public translation: TranslationService) {}

  async ngOnInit() {
    // Initialize translations on the client only
    if (typeof window !== 'undefined') {
      await this.translation.setLanguage('en');
    }
  }

  async setLang(code: string) {
    await this.translation.setLanguage(code);
  }

  currentLang() {
    return this.translation.currentLang();
  }

  tx(key: string) {
    return this.translation.translate(key);
  }
}
