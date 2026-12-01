import { Component, OnInit, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AtencionService } from '../../core/services/atencion.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="h-screen w-full flex flex-col items-center justify-center relative font-sans overflow-hidden selection:bg-emerald-500 selection:text-white p-2">
      
      <!-- BACKGROUND IMAGEN PROFESIONAL CON OVERLAY -->
      <div class="fixed inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2000" 
               alt="Arquitectura Gubernamental" 
               class="w-full h-full object-cover opacity-80" />
          <div class="absolute inset-0 bg-slate-50/60 dark:bg-slate-950/80 backdrop-blur-md"></div>
          
          <!-- Gradientes sutiles extra para mantener el "glow" emerald corporativo -->
          <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-400/20 rounded-full blur-[140px] mix-blend-multiply"></div>
          <div class="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-green-400/20 rounded-full blur-[140px] mix-blend-multiply"></div>
      </div>
      
      <div class="relative z-10 w-full max-w-[96vw] h-full flex flex-col items-center justify-between py-2 overflow-hidden">
          
          <header class="text-center mb-2 animate-premium-entry flex flex-col items-center shrink-0">
              <div class="flex items-center justify-center gap-4">
                  <div *ngIf="empresa?.logo" class="max-h-[55px] flex items-center justify-center">
                       <img [src]="empresa.logo" alt="Logo" class="max-h-[55px] object-contain select-none" />
                  </div>
                  <div *ngIf="!empresa?.logo && empresa?.logotipo" class="max-h-[55px] flex items-center justify-center">
                       <img [src]="empresa.logotipo" alt="Logotipo" class="max-h-[55px] object-contain select-none" />
                  </div>
                  <div class="flex flex-col items-start text-left">
                      <h1 class="text-xl md:text-3xl font-black text-slate-800 dark:text-white tracking-tighter leading-tight uppercase flex items-center gap-3">
                          <span *ngIf="empresa?.razonSocial">{{ empresa.razonSocial }}</span>
                          <span *ngIf="!empresa?.razonSocial">
                              Sistema de <span class="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-600">Atención Municipal</span>
                          </span>
                      </h1>
                      <p class="text-slate-500 dark:text-slate-400 text-[10px] font-black tracking-[0.4em] uppercase opacity-80 mt-1">
                          <span *ngIf="empresa?.ruc">RUC: {{ empresa.ruc }} - </span>
                          <span>{{ empresa?.direccion || 'Gestión Institucional Centralizada' }}</span>
                      </p>
                  </div>
              </div>
          </header>

          <main class="w-full grid grid-cols-1 md:grid-cols-12 gap-3 animate-premium-entry stagger-1 flex-1 min-h-0 py-1">
              
              <a routerLink="/recepcion" class="col-span-1 md:col-span-7 group dark-card relative bg-emerald-900 rounded-[1.5rem] p-4 lg:p-6 overflow-hidden shadow-xl hover:-translate-y-1 transition-all duration-500 cursor-pointer text-white no-underline flex flex-col justify-between border border-white/10 min-h-[120px]">
                  <img src="https://images.unsplash.com/photo-1556740758-90de374c12ad?auto=format&fit=crop&q=80&w=1200" alt="Reception" class="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700" />
                  <div class="absolute inset-0 bg-gradient-to-br from-emerald-900/80 via-emerald-800/40 to-transparent"></div>
                  <div class="absolute -top-16 -right-16 w-64 h-64 bg-white opacity-10 mix-blend-overlay rounded-full blur-[60px] transform group-hover:scale-110 transition-transform"></div>
                  
                  <div class="flex justify-between items-start relative z-10">
                      <div class="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/30 shadow-inner group-hover:bg-white group-hover:text-emerald-600 transition-all duration-500">
                          <i class="pi pi-id-card text-2xl"></i>
                      </div>
                      <span class="px-3 py-1 bg-white/20 backdrop-blur-sm text-[9px] font-black uppercase tracking-[0.2em] rounded-full border border-white/20">Atención Ciudadana</span>
                  </div>
                  
                  <div class="relative z-10 mt-6 text-left">
                      <h2 class="text-3xl font-black tracking-tighter mb-1 group-hover:translate-x-1 transition-transform">Recepción Inteligente</h2>
                      <p class="text-emerald-50 font-bold text-xs max-w-md opacity-90 leading-tight">Gestión de colas, registro de ciudadanos y expedición de tickets en tiempo real.</p>
                  </div>
              </a>

              <a routerLink="/login" class="col-span-1 md:col-span-5 group dark-card relative rounded-[1.5rem] p-4 lg:p-6 shadow-lg border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-transparent hover:-translate-y-1 transition-all duration-500 cursor-pointer no-underline flex flex-col justify-between min-h-[120px] overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&q=80&w=800" alt="Office Desk" class="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/40 to-slate-900/10 backdrop-blur-[1px] group-hover:bg-slate-900/10 transition-colors"></div>
                  
                  <div class="flex justify-between items-start relative z-10">
                      <div class="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/20 group-hover:bg-emerald-600 transition-colors">
                          <i class="pi pi-user text-xl"></i>
                      </div>
                      <span class="text-white bg-white/10 backdrop-blur-md rounded-full p-2 border border-white/20 text-xs"><i class="pi pi-arrow-up-right"></i></span>
                  </div>
                  <div class="mt-auto relative z-10">
                      <h2 class="text-xl font-black text-white tracking-tight leading-tight group-hover:text-emerald-300">Portal Empleado</h2>
                      <p class="text-slate-300 font-bold text-[10px] opacity-70">Escritorio y atención.</p>
                  </div>
              </a>

              <div class="col-span-1 md:col-span-12 group/main relative overflow-hidden rounded-[1.5rem] p-4 lg:p-6 shadow-2xl border border-slate-200 dark:border-slate-800 transition-all duration-500 bg-white/80 dark:bg-slate-900 flex-1 min-h-0">
                  <img src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=2000" alt="Control Center" class="absolute inset-0 w-full h-full object-cover opacity-40 group-hover/main:scale-105 transition-transform duration-700" />
                  <div class="absolute inset-0 bg-gradient-to-br from-slate-100/90 via-slate-50/60 to-transparent dark:from-slate-900 dark:via-slate-900/80 dark:to-transparent"></div>
                  
                  <div class="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-2 relative z-10 gap-4">
                      <div class="flex items-center gap-5">
                            <!-- Ícono TV: fondo emerald claro en día, semi-transparente en noche -->
                            <div class="w-12 h-12 bg-emerald-100 dark:bg-white/10 backdrop-blur-xl border border-emerald-300 dark:border-white/20 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg">
                                <i class="pi pi-desktop text-2xl"></i>
                            </div>
                            <div>
                                <h2 class="text-xl md:text-2xl font-black text-slate-800 dark:text-white tracking-tighter leading-none mb-1">Monitores de Atención (TVs)</h2>
                                <p class="text-[9px] font-black text-emerald-600 dark:text-emerald-500/80 tracking-[0.4em] uppercase">
                                    {{ empresa?.razonSocial || 'Municipalidad Prueba' }}
                                </p>
                            </div>
                      </div>
                      <!-- Badge ONLINE: fondo blanco sólido en día -->
                      <div class="flex items-center gap-3 bg-white dark:bg-white/5 backdrop-blur-md px-4 py-1.5 rounded-full border border-slate-200 dark:border-white/10 shadow-md">
                          <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.8)]"></span>
                          <span class="text-[9px] font-black text-slate-700 dark:text-white uppercase tracking-[0.2em]">Online</span>
                      </div>
                  </div>
                  
                  <!-- NAVEGACIÓN DE CARRUSEL -->
                  <div class="relative group/carousel h-full flex items-center">
                      <!-- Flecha Izquierda -->
                      <button (click)="scrollTVs(-1)" class="absolute left-0 z-20 w-10 h-10 bg-emerald-600 border border-emerald-500 rounded-full flex items-center justify-center text-white hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-emerald-600/30 cursor-pointer -translate-x-2">
                          <i class="pi pi-chevron-left text-sm font-black"></i>
                      </button>

                      <!-- Contenedor Scrollable -->
                      <div #tvContainer class="w-full flex gap-5 overflow-x-auto scroll-smooth scrollbar-none py-4 relative z-10">
                          <a *ngFor="let tv of pantallas" [routerLink]="['/tv', tv.id]" target="_blank" class="shrink-0 w-[240px] group/tv relative overflow-hidden bg-white dark:bg-white/5 backdrop-blur-md border border-slate-200 dark:border-white/10 p-5 rounded-[1.8rem] hover:bg-slate-50 dark:hover:bg-white/15 hover:border-emerald-500/50 hover:-translate-y-1 transition-all no-underline flex flex-col h-[140px] shadow-lg">
                              <div class="flex items-start gap-4 mb-3">
                                  <!-- Ícono TV de la tarjeta: fondo emerald claro en día -->
                                  <div class="w-12 h-12 bg-emerald-100 dark:bg-white/10 border border-emerald-200 dark:border-white/10 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-lg group-hover/tv:bg-emerald-600 group-hover/tv:text-white transition-all duration-500 font-bold shrink-0">
                                      <i class="pi pi-desktop text-xl"></i>
                                  </div>
                                  <div class="overflow-hidden flex flex-col justify-center h-12">
                                      <h4 class="font-black text-slate-800 dark:text-white text-base truncate mb-1 tracking-tight group-hover/tv:text-emerald-600 dark:group-hover/tv:text-emerald-300 transition-colors uppercase leading-none">{{ tv.nombre }}</h4>
                                      <div class="flex items-center gap-1.5">
                                          <i class="pi pi-map-marker text-[10px] text-emerald-500"></i>
                                          <span class="text-[9px] text-slate-500 dark:text-slate-300 font-bold uppercase tracking-widest truncate">{{ tv.ubicacion || 'GENERAL' }}</span>
                                      </div>
                                  </div>
                              </div>
                              <div class="mt-auto flex justify-end">
                                  <!-- Botón CONECTAR: borde más visible en día -->
                                  <div class="px-4 py-2 bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-[9px] font-black uppercase tracking-widest group-hover/tv:bg-emerald-600 group-hover/tv:text-white transition-all flex items-center gap-2 border border-emerald-400/50 dark:border-emerald-500/30 shadow-sm">
                                      CONECTAR <i class="pi pi-external-link scale-75"></i>
                                  </div>
                              </div>
                          </a>
                          
                          <!-- Estado vacío: colores visibles en día -->
                          <div *ngIf="pantallas.length === 0" class="w-full border-2 border-dashed border-slate-300 dark:border-white/10 rounded-[1.5rem] flex flex-col items-center justify-center text-center p-6 h-[140px] bg-slate-50 dark:bg-white/5 shrink-0">
                              <i class="pi pi-server text-slate-400 dark:text-white/20 text-2xl mb-2"></i>
                              <span class="text-[9px] text-slate-500 dark:text-white/40 font-black uppercase tracking-[0.3em]">Buscando Nodos...</span>
                          </div>
                      </div>

                      <!-- Flecha Derecha -->
                      <button (click)="scrollTVs(1)" class="absolute right-0 z-20 w-10 h-10 bg-emerald-600 border border-emerald-500 rounded-full flex items-center justify-center text-white hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-emerald-600/30 cursor-pointer translate-x-2">
                          <i class="pi pi-chevron-right text-sm font-black"></i>
                      </button>
                  </div>
              </div>

              <a routerLink="/totem" class="col-span-1 md:col-span-4 group dark-card relative overflow-hidden rounded-[1.5rem] p-4 lg:p-5 shadow-lg border border-slate-200 dark:border-white/10 bg-white/80 dark:bg-transparent hover:-translate-y-1 transition-all duration-500 cursor-pointer no-underline flex flex-col justify-between min-h-[120px]">
                  <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&q=80&w=800" alt="Legacy Tech" class="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/40 to-slate-900/10 backdrop-blur-[1px] group-hover:bg-slate-900/10 transition-colors"></div>
                  
                  <div class="relative z-10 flex items-start justify-between">
                      <div class="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center text-white border border-white/20 group-hover:bg-emerald-600 transition-colors">
                          <i class="pi pi-history text-lg"></i>
                      </div>
                      <span class="text-white bg-white/10 backdrop-blur-md rounded-full p-2 border border-white/20 text-xs"><i class="pi pi-arrow-up-right"></i></span>
                  </div>

                  <div class="mt-auto relative z-10 text-left">
                      <h2 class="text-xl font-black text-white tracking-tight leading-tight group-hover:text-emerald-300">Tótem Legado</h2>
                      <p class="text-slate-300 font-bold text-[10px] opacity-70">Versión clásica de atención.</p>
                  </div>
              </a>

              <!-- MASTER ADMIN REBALANCED (8/12) - ESTILO INMERSIVO -->
              <div class="col-span-1 md:col-span-8 flex items-center">
                  <a routerLink="/admin" class="w-full group relative px-6 py-3.5 bg-white dark:bg-slate-950 rounded-[1.5rem] overflow-hidden cursor-pointer shadow-2xl hover:-translate-y-1 transition-all duration-300 no-underline flex items-center justify-between border border-slate-200 dark:border-slate-800">
                      <img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc4b?auto=format&fit=crop&q=80&w=1600" alt="Admin Infrastructure" class="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:scale-110 group-hover:opacity-40 transition-all duration-700" />
                      <div class="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent dark:from-slate-950 dark:via-slate-950/80"></div>
                      
                      <div class="flex items-center gap-6 relative z-10">
                          <div class="w-14 h-14 bg-white/5 backdrop-blur-xl rounded-2xl flex items-center justify-center text-emerald-400 border border-white/10 group-hover:rotate-6 group-hover:border-emerald-500/50 transition-all">
                              <i class="pi pi-shield text-2xl"></i>
                          </div>
                          <div class="text-left">
                              <span class="text-slate-800 dark:text-white font-black text-2xl tracking-tighter block leading-none mb-1">Mando Central Integrado</span>
                              <span class="text-emerald-500 font-bold text-[9px] uppercase tracking-[0.5em] block opacity-80">Arquitectura de Control Administrativo</span>
                          </div>
                      </div>
                      <div class="flex items-center gap-3 relative z-10">
                          <div class="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-[10px] font-black uppercase tracking-widest hidden lg:block">Configuración Core</div>
                          <i class="pi pi-chevron-right text-slate-400 dark:text-white/40 group-hover:translate-x-1 group-hover:text-emerald-500 transition-all text-xl"></i>
                      </div>
                  </a>
              </div>

          </main>

          <!-- WATERMARK -->
          <div class="absolute bottom-4 right-6 opacity-30 hover:opacity-100 transition-opacity z-20 hidden md:block">
              <span class="text-[8px] font-black uppercase tracking-widest text-slate-400 dark:text-slate-300 bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-slate-200 dark:border-white/10 shadow-sm">
                 Plataforma Protegida
              </span>
          </div>

      </div>

    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;  
      overflow: hidden;
    }
    .animate-premium-entry {
        animation: premiumEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        opacity: 0;
    }
    .stagger-1 { animation-delay: 0.1s; }
    .stagger-2 { animation-delay: 0.2s; }
    
    @keyframes premiumEntry {
        0% { opacity: 0; transform: translateY(20px) scale(0.98); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    .scrollbar-none::-webkit-scrollbar { display: none; }
    .scrollbar-none { -ms-overflow-style: none; scrollbar-width: none; }
  `]
})
export class HomeComponent implements OnInit {
  private service = inject(AtencionService);
  pantallas: any[] = [];
  empresa: any = null;
  
  @ViewChild('tvContainer') tvContainer!: ElementRef;

  ngOnInit() {
    this.service.obtenerPantallas().subscribe({
        next: (res) => this.pantallas = res,
        error: (err) => console.error("Error cargando monitores:", err)
    });

    this.service.obtenerEmpresaPublico().subscribe({
        next: (res) => this.empresa = res,
        error: (err) => console.error("Error cargando empresa:", err)
    });
  }

  scrollTVs(direccion: number) {
    if (this.tvContainer) {
      const scrollAmount = 300;
      this.tvContainer.nativeElement.scrollBy({
        left: direccion * scrollAmount,
        behavior: 'smooth'
      });
    }
  }
}
