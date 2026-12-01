import { Injectable, signal, effect } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private readonly STORAGE_KEY = 'app-theme';
  
  // Theme state signal, default to 'light' (Day Mode) or read from localStorage
  theme = signal<'light' | 'dark'>('light');

  constructor() {
    this.initializeTheme();
  }

  /**
   * Initializes the theme state from localStorage or system preference.
   */
  private initializeTheme() {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem(this.STORAGE_KEY) as 'light' | 'dark' | null;
      
      if (savedTheme) {
        this.theme.set(savedTheme);
      } else {
        // Fallback to system preference
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        this.theme.set(prefersDark ? 'dark' : 'light');
      }
      
      this.applyTheme(this.theme());
    }
  }

  /**
   * Toggles the theme between 'light' and 'dark'.
   */
  toggleTheme() {
    const newTheme = this.theme() === 'light' ? 'dark' : 'light';
    this.theme.set(newTheme);
    this.applyTheme(newTheme);
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.STORAGE_KEY, newTheme);
    }
  }

  /**
   * Applies the theme classes on document root.
   */
  private applyTheme(theme: 'light' | 'dark') {
    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      if (theme === 'dark') {
        root.classList.add('dark-mode');
        root.classList.add('dark'); // Also add .dark standard Tailwind class just in case
      } else {
        root.classList.remove('dark-mode');
        root.classList.remove('dark');
      }
    }
  }
}
