import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeToggleComponent } from './core/components/theme-toggle.component';
import { ThemeService } from './core/services/theme.service';
import { AtencionService } from './core/services/atencion.service';
import { Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ThemeToggleComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('atencion-frontend');
  private themeService = inject(ThemeService);
  private atencionService = inject(AtencionService);
  private titleService = inject(Title);
  private document = inject(DOCUMENT);

  ngOnInit() {
    this.atencionService.obtenerEmpresaPublico().subscribe({
      next: (res: any) => {
        const empresa = res?.data || res; // depending on how the backend wraps the response
        if (empresa) {
          const nombre = empresa.razonSocial || 'Municipal';
          this.titleService.setTitle(`${nombre} - Atención`);

          // Set Favicon
          if (empresa.logo) {
            const link: HTMLLinkElement = this.document.querySelector("link[rel*='icon']") || this.document.createElement('link');
            link.type = 'image/x-icon';
            link.rel = 'icon';
            link.href = empresa.logo;
            this.document.head.appendChild(link);
          }
        }
      },
      error: (err) => console.error('Error fetching empresa info for title/favicon', err)
    });
  }
}
