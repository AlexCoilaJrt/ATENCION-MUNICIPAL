import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../services/theme.service';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button (click)="toggleTheme()" 
            class="fixed bottom-6 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 cursor-pointer z-[9999] hover:scale-110 active:scale-95 group focus:outline-none"
            [ngClass]="theme() === 'dark' ? 'bg-slate-900/60 backdrop-blur-xl border border-white/10 text-amber-300 shadow-amber-500/10' : 'bg-white/60 backdrop-blur-xl border border-slate-200 text-slate-800 shadow-slate-900/10'">
      
      <!-- Icon Container with rotation transition -->
      <div class="relative w-7 h-7 flex items-center justify-center transition-transform duration-700 group-hover:rotate-45">
        <!-- Sun Icon (visible in light mode) -->
        <i *ngIf="theme() === 'light'" class="pi pi-sun text-2xl animate-fade-in"></i>
        
        <!-- Moon Icon (visible in dark mode) -->
        <i *ngIf="theme() === 'dark'" class="pi pi-moon text-2xl animate-fade-in text-amber-300"></i>
      </div>
      
      <!-- Tooltip -->
      <span class="absolute right-full mr-4 px-3 py-1.5 bg-slate-800 dark:bg-slate-900 !text-white shadow-xl text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap">
        {{ theme() === 'dark' ? 'Modo Día' : 'Modo Noche' }}
      </span>
    </button>
  `,
  styles: [`
    .animate-fade-in {
      animation: fadeIn 0.3s ease-out forwards;
    }
    @keyframes fadeIn {
      from { opacity: 0; transform: scale(0.8); }
      to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class ThemeToggleComponent {
  private themeService = inject(ThemeService);
  theme = this.themeService.theme;

  toggleTheme() {
    this.themeService.toggleTheme();
  }
}
