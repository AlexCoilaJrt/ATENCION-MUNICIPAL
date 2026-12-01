import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AtencionService } from '../../core/services/atencion.service';
import { Subscription, interval, startWith, switchMap } from 'rxjs';

// PrimeNG
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ProgressBarModule } from 'primeng/progressbar';

@Component({
  selector: 'app-display',
  standalone: true,
  imports: [CommonModule, CardModule, TagModule, ProgressBarModule],
  template: `
    <div class="h-screen w-full flex flex-col font-sans overflow-hidden relative selection:bg-cyan-500 selection:text-white bg-gradient-to-br from-slate-50 via-slate-100 to-slate-200/80 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-white">
      
      <!-- BACKGROUND IMAGEN PROFESIONAL CON OVERLAY -->
      <div class="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=2000" 
               alt="Fondo Institucional" 
               class="w-full h-full object-cover opacity-10 dark:opacity-25 transition-opacity duration-500" />
          <div class="absolute inset-0 bg-gradient-to-br from-slate-50/90 via-slate-100/90 to-slate-200/80 dark:from-slate-950/95 dark:via-slate-900/95 dark:to-slate-950/95"></div>
          
          <!-- Gradientes sutiles para efecto Glow -->
          <div class="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-emerald-500/10 dark:bg-cyan-500/20 rounded-full blur-[140px] mix-blend-overlay"></div>
          <div class="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-[140px] mix-blend-overlay"></div>
      </div>

      <!-- HEADER TV DINÁMICO (NORMAL O ALERTA) -->
      <header class="h-[84px] relative z-10 mx-6 mt-6 rounded-[2rem] shadow-xl shrink-0 transition-all overflow-hidden border"
              [ngClass]="mostrarAlerta ? 'bg-gradient-to-r from-emerald-500 to-teal-500 border-white/20 animate-pulse shadow-[0_0_50px_rgba(16,185,129,0.5)]' : 'bg-white/80 dark:bg-slate-900/60 backdrop-blur-xl border-slate-200/80 dark:border-white/10'">
        
        <!-- ESTADO NORMAL -->
        <div *ngIf="!mostrarAlerta" class="w-full h-full p-2 px-8 flex justify-between items-center animate-fade-in">
            <div class="flex items-center gap-6">
                <div *ngIf="empresa?.logo || empresa?.logotipo" class="bg-slate-50 dark:bg-white/5 p-2 rounded-2xl border border-slate-200/50 dark:border-white/10 flex items-center justify-center shadow-sm">
                    <img [src]="empresa?.logo || empresa?.logotipo" alt="Logo" class="max-h-[44px] w-auto object-contain select-none" />
                </div>
                <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]">
                    <i class="pi pi-desktop text-3xl"></i>
                </div>
                <div>
                    <h1 class="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter drop-shadow-sm leading-none">Atención Municipal</h1>
                    <p class="text-emerald-600 dark:text-emerald-400 font-bold tracking-[0.3em] text-[10px] mt-1.5">SISTEMA INTEGRADO DE TURNOS</p>
                </div>
            </div>
            <div class="text-right flex flex-col justify-center select-none">
                <div class="text-4xl font-black text-slate-800 dark:text-white tracking-tighter leading-none">{{ currentTime | date:'HH:mm' }}</div>
                <div class="text-emerald-600 dark:text-emerald-400 text-[10px] font-bold uppercase tracking-[0.2em] mt-1.5">{{ currentFechaFormateada }}</div>
            </div>
        </div>

        <!-- ESTADO ALERTA (NUEVO LLAMADO) -->
        <div *ngIf="mostrarAlerta" class="w-full h-full px-8 flex justify-between items-center text-white animate-slide-in relative">
            <div class="absolute inset-0 bg-white/10 w-1/2 h-full -skew-x-12 translate-x-[-100%] animate-[slideRight_1.5s_infinite]"></div>
            
            <div class="flex items-center gap-6 relative z-10">
                <div class="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center shadow-inner border border-white/30 animate-bounce">
                    <i class="pi pi-bell text-3xl text-white"></i>
                </div>
                <div>
                    <h2 class="text-[10px] font-bold uppercase tracking-[0.4em] text-white/80 drop-shadow-sm">{{ ticketAlerta?.nombreArea }} <span *ngIf="ticketAlerta?.ventanilla">| Módulo {{ ticketAlerta?.ventanilla }}</span></h2>
                    <h1 class="text-4xl font-black uppercase tracking-widest drop-shadow-md leading-none mt-1">{{ ticketAlerta?.nombreCiudadano || 'PÚBLICO GENERAL' }}</h1>
                </div>
            </div>
            
            <div class="flex items-center gap-8 relative z-10">
                <div class="text-right">
                    <p class="text-[10px] font-bold uppercase tracking-[0.4em] text-white/80">Acercarse por favor</p>
                    <p class="text-lg font-black uppercase tracking-widest drop-shadow-md mt-1">NUEVO LLAMADO</p>
                </div>
                <div class="bg-white text-emerald-600 px-8 py-2 rounded-full font-black text-5xl shadow-[0_0_20px_rgba(255,255,255,0.3)] border-4 border-emerald-400/30">
                    {{ ticketAlerta?.codigoTicket }}
                </div>
            </div>
        </div>
      </header>

      <!-- CONTENIDO PRINCIPAL: GRID 12 COLUMNAS (ALINEACIÓN ESTRICTA) -->
      <div class="flex-grow grid grid-cols-12 gap-6 overflow-hidden mt-6 mb-4 mx-6 relative z-10">
        
        <!-- COLUMNA IZQUIERDA: MULTIMEDIA PRINCIPAL (70-75%) -->
        <main class="col-span-12 lg:col-span-8 xl:col-span-9 flex flex-col h-full overflow-hidden relative rounded-[2.5rem] shadow-2xl">
            <!-- BLOQUE DE CAMPAÑAS MULTIMEDIA (DINÁMICO CON CLASE DARK-CARD) - AHORA OCUPA EL 100% -->
            <div class="flex-1 w-full h-full bg-black/90 backdrop-blur-xl overflow-hidden relative group dark-card">
                <div class="tv-campaign-badge absolute top-6 left-6 z-20 flex items-center gap-2 bg-black/40 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10 shadow-md">
                    <div class="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping"></div>
                    <span class="text-xs font-black text-white uppercase tracking-[0.3em]">Campaña Institucional</span>
                </div>
                
                <div class="w-full h-full relative">
                    <!-- YOUTUBE PLAYER -->
                    <iframe *ngIf="campanaActual.tipo === 'video' && isYoutube(campanaActual.url)"
                            [src]="campanaActual.safeUrl"
                            class="w-full h-full border-none"
                            allow="autoplay; encrypted-media" 
                            allowfullscreen
                            (load)="onIframeLoad()">
                    </iframe>

                    <!-- LOCAL VIDEO PLAYER -->
                    <video *ngIf="campanaActual.tipo === 'video' && !isYoutube(campanaActual.url)" 
                           [src]="campanaActual.safeUrl" 
                           autoplay loop muted playsinline
                           (error)="onMediaError($event)"
                           class="w-full h-full object-cover bg-black/95 shadow-inner">
                    </video>
                    
                    <!-- IMAGE -->
                    <img *ngIf="campanaActual.tipo === 'image'" 
                         [src]="campanaActual.url" 
                         alt="Campaña"
                         (error)="onMediaError($event)"
                         class="w-full h-full object-cover bg-black/95 animate-fade-in" />

                    <!-- FALLBACK CUANDO EL VIDEO/IMAGEN NO CARGA -->
                    <div *ngIf="videoError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/95 text-white/40">
                        <i class="pi pi-exclamation-triangle text-6xl mb-6"></i>
                        <p class="text-sm font-black uppercase tracking-[0.3em]">Error al cargar multimedia</p>
                        <p class="text-[10px] mt-3 opacity-50 max-w-lg truncate px-6">{{ campanaActual.url }}</p>
                    </div>

                    <!-- SIN CAMPAÑAS ACTIVAS -->
                    <div *ngIf="campanas.length === 0 && !videoError" class="absolute inset-0 flex flex-col items-center justify-center bg-black/95 text-white/20">
                        <i class="pi pi-stop-circle text-6xl mb-6"></i>
                        <p class="text-sm font-black uppercase tracking-[0.3em]">Campañas en pausa</p>
                        <p class="text-[10px] mt-3 opacity-40">Contenido disponible en horario establecido</p>
                    </div>

                    <!-- DEBUG INFO -->
                    <div *ngIf="isDebug" class="absolute top-4 right-4 z-30 bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg text-[10px] text-white/60 font-mono leading-relaxed max-w-[400px] text-right">
                        <div>camp: {{ campanas.length }} (global + específicas)</div>
                        <div *ngIf="campanaActual.id">id: {{ campanaActual.id }} | {{ campanaActual.tipo }} | {{ campanaActual.isGlobal ? 'GLOBAL' : 'ESPECÍFICA' }}</div>
                        <div class="text-yellow-400/60">{{ debugRes }}</div>
                    </div>

                    <!-- OVERLAY DE TEXTO DE CAMPAÑA -->
                    <div class="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-10 transition-all group-hover:pb-12">
                        <div class="flex items-end justify-between border-l-4 border-emerald-500 pl-6">
                            <div>
                                <h3 class="text-4xl font-black text-white uppercase tracking-tight leading-none drop-shadow-md mb-2">{{ campanaActual.titulo }}</h3>
                                <p class="text-emerald-400 text-lg font-bold uppercase tracking-[0.2em] drop-shadow-sm">{{ campanaActual.subtitulo }}</p>
                            </div>
                            <div class="hidden lg:block mr-4">
                                <i class="pi pi-play-circle text-white/30 text-5xl hover:text-emerald-400 transition-colors cursor-pointer"></i>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <!-- SECCION DERECHA: VENTANILLAS ACTIVAS 100% -->
        <aside class="col-span-12 lg:col-span-4 xl:col-span-3 flex flex-col bg-white/90 dark:bg-slate-900/80 backdrop-blur-2xl border border-slate-200/80 dark:border-white/10 rounded-[2.5rem] shadow-2xl h-full overflow-hidden">
            
            <div class="p-6 pb-4 border-b border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-black/20 shrink-0">
                <div class="flex items-center gap-4">
                    <div class="w-3 h-10 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.4)]"></div>
                    <div>
                        <h2 class="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter leading-none">Ventanillas</h2>
                        <p class="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-[0.2em] mt-1.5">Atención en curso</p>
                    </div>
                </div>
            </div>
            
            <div class="flex-grow overflow-auto p-4 space-y-4 custom-scrollbar bg-slate-50/30 dark:bg-transparent">
                <div *ngFor="let t of llamados; let i = index" class="bg-white dark:bg-slate-800/90 hover:bg-slate-50 dark:hover:bg-slate-700/90 transition-all p-5 rounded-3xl border border-slate-200/80 dark:border-white/10 flex flex-col group animate-slide-in shadow-md relative overflow-hidden" [style.animation-delay.ms]="i * 50">
                    <div class="absolute left-0 top-0 bottom-0 w-2" [ngClass]="i === 0 ? 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.6)]' : 'bg-slate-300 dark:bg-white/20'"></div>
                    
                    <div class="flex justify-between items-start mb-2 pl-4">
                        <div class="text-xs text-slate-500 dark:text-white/60 font-black uppercase tracking-[0.15em]">{{t.nombreArea}} <span *ngIf="t.ventanilla">| V-{{t.ventanilla}}</span></div>
                        <div class="w-3 h-3 rounded-full" [ngClass]="i === 0 ? 'bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,1)]' : 'bg-emerald-500/50'"></div>
                    </div>
                    <div class="text-5xl font-black text-slate-800 dark:text-white tracking-tight group-hover:text-emerald-600 dark:group-hover:text-teal-300 transition-colors pl-4 leading-none mb-2">{{t.codigoTicket}}</div>
                    <div class="text-sm text-slate-600 dark:text-teal-100/80 font-bold truncate pl-4 uppercase tracking-wide">{{t.nombreCiudadano || 'Público General'}}</div>
                </div>
                
                <div *ngIf="llamados.length === 0" class="flex flex-col items-center justify-center h-full p-4 w-full animate-fade-in">
                    <i class="pi pi-desktop text-4xl text-slate-300 dark:text-white/20 mb-4"></i>
                    <h3 class="text-xs font-black text-slate-500 dark:text-white/40 uppercase tracking-[0.2em] mb-6 text-center">Este monitor atiende:</h3>
                    
                    <div class="flex flex-wrap justify-center gap-2 w-full max-w-sm">
                        <ng-container *ngIf="pantallaConfig?.areaNombres?.length > 0; else globalMode">
                            <div *ngFor="let area of pantallaConfig.areaNombres" class="bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2.5 text-[10px] font-bold text-slate-600 dark:text-white/70 uppercase tracking-widest shadow-sm flex items-center gap-2 text-center">
                                <div class="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {{ area }}
                            </div>
                        </ng-container>
                        <ng-template #globalMode>
                            <div class="bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-500/30 rounded-xl px-6 py-3 text-xs font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.2em] shadow-sm flex items-center gap-3">
                                <i class="pi pi-globe text-lg"></i> Todas las Áreas
                            </div>
                        </ng-template>
                    </div>
                </div>
            </div>

            <!-- BARRA DE ACTUALIZACION -->
            <div class="p-4 bg-slate-50 dark:bg-black/20 border-t border-slate-200 dark:border-white/5 shrink-0">
                <div class="flex justify-between items-center mb-2 px-1">
                    <span class="text-[9px] font-black text-slate-400 dark:text-white/40 uppercase tracking-widest">Sincronización</span>
                    <span class="text-[9px] font-black text-emerald-600 dark:text-cyan-400 uppercase tracking-widest"><i class="pi pi-wifi"></i> OK</span>
                </div>
                <p-progressBar [value]="progress" [showValue]="false" styleClass="!h-1.5 !bg-slate-200 dark:!bg-white/5 [&>div]:!bg-emerald-600 dark:[&>div]:!bg-cyan-500 rounded-full"></p-progressBar>
            </div>
        </aside>

      </div>

      <!-- CINTA DESLIZANTE INFERIOR (TICKER DE COLA DE ESPERA) -->
      <div class="h-[70px] bg-slate-900 text-white flex items-center overflow-hidden shrink-0 relative z-10 border-t border-white/10 shadow-[0_-10px_30px_rgba(0,0,0,0.5)]">
          <!-- CABECERA FIJA DEL TICKER -->
          <div class="bg-gradient-to-r from-emerald-600 to-teal-600 h-full flex items-center px-8 font-black uppercase tracking-widest text-lg z-20 shadow-[10px_0_20px_rgba(0,0,0,0.8)] shrink-0 border-r border-white/20">
              <i class="pi pi-users mr-3 text-2xl"></i> En Espera ({{ cola.length }})
          </div>
          
          <!-- CONTENIDO DESLIZANTE -->
          <div class="flex-grow overflow-hidden h-full flex items-center relative bg-slate-950/50">
              <div class="animate-ticker whitespace-nowrap flex items-center h-full" [ngClass]="{'opacity-50': cola.length === 0}">
                  <!-- Mostrar cuando hay cola -->
                  <ng-container *ngIf="cola.length > 0">
                      <!-- Lista original -->
                      <div class="inline-flex items-center" *ngFor="let c of cola">
                          <span class="text-emerald-400 font-bold ml-12 mr-3 text-sm uppercase tracking-widest">{{ c.nombreArea }}</span>
                          <span class="text-4xl font-black tracking-tighter text-white">{{ c.codigoTicket }}</span>
                          <span class="mx-12 text-white/20 text-3xl">•</span>
                      </div>
                      <!-- Lista duplicada para hacer el loop infinito sin cortes -->
                      <div class="inline-flex items-center" *ngFor="let c of cola">
                          <span class="text-emerald-400 font-bold ml-12 mr-3 text-sm uppercase tracking-widest">{{ c.nombreArea }}</span>
                          <span class="text-4xl font-black tracking-tighter text-white">{{ c.codigoTicket }}</span>
                          <span class="mx-12 text-white/20 text-3xl">•</span>
                      </div>
                  </ng-container>
                  
                  <!-- Mostrar cuando no hay cola -->
                  <div *ngIf="cola.length === 0" class="inline-flex items-center text-white/40 text-lg font-bold tracking-[0.5em] uppercase px-12">
                      No hay ciudadanos en sala de espera en este momento
                  </div>
              </div>
          </div>
      </div>
      
      <!-- OVERLAY DE ACTIVACION DE AUDIO (Para saltar bloqueo del navegador) -->
      <div *ngIf="!audioActivado" 
           class="fixed inset-0 z-[100] bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-10 text-center animate-premium-entry">
          
          <!-- Botón de regreso al menú -->
          <button (click)="regresarAlMenu()" 
                  class="absolute top-8 right-8 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 text-slate-800 dark:text-white/50 hover:text-emerald-600 p-4 rounded-2xl border border-slate-200 dark:border-white/10 transition-all cursor-pointer flex items-center gap-2 hover:scale-105 active:scale-95">
              <i class="pi pi-arrow-left text-lg"></i>
              <span class="text-[9px] font-black uppercase tracking-wider hidden md:inline">Regresar</span>
          </button>

          <!-- Logo o Fallback con el mismo estilo Premium -->
          <div *ngIf="empresa?.logo || empresa?.logotipo" class="bg-white/60 dark:bg-white/10 backdrop-blur-md p-4 rounded-3xl shadow-2xl border border-slate-200 dark:border-white/20 flex items-center justify-center mb-8">
              <img [src]="empresa?.logo || empresa?.logotipo" alt="Logo" class="max-h-[100px] w-auto object-contain select-none" />
          </div>

          <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-24 h-24 bg-emerald-600 rounded-3xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-8">
              <i class="pi pi-volume-up text-5xl text-white"></i>
          </div>

          <h2 class="text-4xl font-black text-slate-800 dark:text-white mb-4 uppercase tracking-tighter">Audio Desactivado</h2>
          <p class="text-slate-600 dark:text-emerald-200/70 text-lg mb-10 max-w-md font-medium">Haga clic en el botón de abajo para que el monitor pueda anunciar los tickets por los altavoces.</p>
          <button (click)="activarAudio()" 
                  class="bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-12 py-5 rounded-[2rem] font-black text-xl uppercase tracking-widest shadow-2xl hover:scale-105 active:scale-95 transition-all border border-white/20">
              Activar Sonido del Monitor
          </button>
      </div>

    </div>
  `,
  styles: [`
    .custom-scrollbar::-webkit-scrollbar { width: 6px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(15, 23, 42, 0.15); border-radius: 10px; }
    .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(15, 23, 42, 0.25); }
    :host-context(.dark-mode) .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.1); }
    :host-context(.dark-mode) .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255, 255, 255, 0.2); }
    .custom-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(15, 23, 42, 0.15) transparent; }
    :host-context(.dark-mode) .custom-scrollbar { scrollbar-color: rgba(255, 255, 255, 0.1) transparent; }
    
    .animate-ticket-pulse { animation: ticketPulse 3.5s infinite; }
    .animate-slide-in { animation: slideIn 0.5s ease-out; }
    .animate-fade-in { animation: fadeIn 1s ease-in; }
    .animate-ticker { animation: ticker 25s linear infinite; }
    .animate-ticker:hover { animation-play-state: paused; }
    @keyframes ticketPulse { 0% { transform: scale(1); } 50% { transform: scale(1.02); } 100% { transform: scale(1); } }
    @keyframes slideIn { from { transform: translateX(50px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideRight { 0% { transform: translateX(-100%) skewX(-12deg); } 100% { transform: translateX(200%) skewX(-12deg); } }
    @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  `]
})
export class DisplayComponent implements OnInit, OnDestroy {
  private service = inject(AtencionService);
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);
  private router = inject(Router);

  idPantalla = 0;
  isDebug = false;
  currentTime = new Date();
  progress = 0;
  llamados: any[] = [];
  cola: any[] = [];
  audioActivado = false;
  empresa: any = null;

  // NUEVO: Alerta de llamado
  mostrarAlerta = false;
  ticketAlerta: any = null;
  alertaTimeout: any;

  get currentFechaFormateada(): string {
    return new Intl.DateTimeFormat('es-ES', { 
        weekday: 'long', 
        day: 'numeric', 
        month: 'long' 
    }).format(this.currentTime).toUpperCase();
  }

  regresarAlMenu() {
    this.router.navigate(['/funcionario']);
  }

  // Campañas Multimedia
  campanas: any[] = [];
  indexCampana = 0;
  campanaActual: any = { tipo: 'none' };
  videoError = false;
  debugRes: string = 'Cargando...';

  onMediaError(event: Event) {
    this.videoError = true;
    const el = event.target as HTMLElement;
    el.style.display = 'none';
  }

  onIframeLoad() {
    // El iframe cargó pero el player de YouTube necesita tiempo para iniciar su API
    // Reintentamos en múltiples intervalos para asegurar que el player esté listo
    [1000, 2000, 3000, 5000, 8000].forEach(delay => {
      setTimeout(() => this.unmuteYoutube(), delay);
    });
  }

  getSafeUrl(url: string) {
    if (!url) return '';
    
    // Optimización de Red: Convertir localhost a la IP actual del servidor si es necesario
    let finalUrl = url.trim();
    if (url.includes('localhost:8089')) {
        const host = window.location.hostname;
        finalUrl = url.replace('localhost', host);
    }

    if (this.isYoutube(finalUrl)) {
        const videoId = this.extractYoutubeId(finalUrl);
        if (videoId) {
            // mute=1 es necesario para que el navegador permita autoplay (política de autoplay)
            // enablejsapi=1 necesario para que postMessage (unmute, playVideo) funcione
            // Al activar el audio o al cargar el iframe, se envía comando postMessage para desmutear y reproducir
            return this.sanitizer.bypassSecurityTrustResourceUrl(`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&enablejsapi=1&playlist=${videoId}&loop=1&controls=0`);
        }
    }
    return this.sanitizer.bypassSecurityTrustResourceUrl(finalUrl);
  }

  isYoutube(url: string | null): boolean {
    if (!url) return false;
    const lowerUrl = url.toLowerCase();
    return lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be');
  }

  private extractYoutubeId(url: string): string {
    if (!url) return '';
    // Regex mejorada para soportar shorts, live, embed, v y parámetros extra
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|live\/|.*[&?]v=))([^#&?]*)/);
    let id = (match && match[1]) ? match[1].substring(0, 11) : '';
    
    // Validar que el ID tenga 11 caracteres (estándar de YouTube)
    if (id.length !== 11) {
        id = '';
    }
    
    console.log('YouTube ID Extracted:', id, 'from:', url);
    return id;
  }

  private timerSubs?: Subscription;
  private autoRefreshSubs?: Subscription;
  private campanaRefreshSubs?: Subscription;
  private campanaTimeout?: any;
  private progressInterval?: any;

  pantallaConfig: any = null;
  repeticionesVoz = 3;
  private currentRepeticion = 0;
  private vocesPremium: SpeechSynthesisVoice[] = [];

  ngOnInit() {
    this.idPantalla = Number(this.route.snapshot.paramMap.get('id'));
    this.isDebug = this.route.snapshot.queryParamMap.get('debug') === '1';

    this.service.obtenerEmpresaPublico().subscribe({
        next: (res) => { this.empresa = res; }
    });

    // Configurar voces Premium cuando estén disponibles
    if ('speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = () => {
            const voces = window.speechSynthesis.getVoices();
            // Buscar voces en español, priorizando Google Natural Voices o Microsoft Neural/Sabina
            this.vocesPremium = voces.filter(v => 
                v.lang.startsWith('es') && 
                (v.name.includes('Google') || v.name.includes('Microsoft Sabina') || v.name.includes('Neural'))
            );
            if (this.vocesPremium.length === 0) {
                this.vocesPremium = voces.filter(v => v.lang.startsWith('es')); // Fallback genérico español
            }
        };
    }

    // 0. Obtener Configuración de la Pantalla
    this.service.obtenerPantallas().subscribe(pantallas => {
        this.pantallaConfig = pantallas.find(p => p.id === this.idPantalla);
        if (this.pantallaConfig && this.pantallaConfig.repeticionesVoz) {
            this.repeticionesVoz = this.pantallaConfig.repeticionesVoz;
        }
    });

    // 1. Reloj
    this.timerSubs = interval(1000).subscribe(() => this.currentTime = new Date());

    // 2. Rotación de Campañas Dinámica (Solicitado)
    this.iniciarRotacion();

    // 2.1 Cargar Campañas del Servidor (Real-time y segmentadas)
    const refreshCampanas = () => {
        this.service.obtenerCampanasActivas(this.idPantalla).subscribe({
            next: (res) => {
                const globales = res ? res.filter((c: any) => c.isGlobal).length : 0;
                const especificas = res ? res.length - globales : 0;
                this.debugRes = res ? `Llegaron ${res.length} campañas (${globales} globales, ${especificas} específicas)` : 'Respuesta NULA';
                
                // Todas las campañas: globales (en todas las TVs) + específicas (asignadas a esta TV)
                const todasLasCampanas = res || [];
                
                if (todasLasCampanas.length > 0) {
                    // Pre-sanitizar URLs para evitar resets de video
                    const campanasProcesadas = todasLasCampanas.map((c: any) => ({
                        ...c,
                        safeUrl: this.getSafeUrl(c.url)
                    }));

                    const haCambiado = JSON.stringify(this.campanas.map(c=>c.id)) !== JSON.stringify(campanasProcesadas.map(c=>c.id));
                    
                    if (haCambiado) {
                        this.campanas = campanasProcesadas;
                        // Si la campaña actual ya no existe o es la primera vez, resetear
                        if (!this.campanaActual || !this.campanas.find(c => c.id === this.campanaActual.id)) {
                            this.indexCampana = 0;
                            this.campanaActual = this.campanas[0];
                            this.videoError = false;
                            this.programarSiguienteCambio();
                        }
                    }
                } else {
                    this.campanas = [];
                    this.campanaActual = { tipo: 'none' };
                    if (this.campanaTimeout) clearTimeout(this.campanaTimeout);
                }
            },
            error: (err) => {
                this.debugRes = 'ERROR API: ' + err.message;
            }
        });
    };
    
    refreshCampanas();
    this.campanaRefreshSubs = interval(30000).subscribe(() => refreshCampanas()); // Refresh list every 30 seconds

    // 2. Auto-refresco de datos cada 2 segundos (Casi tiempo real)
    this.autoRefreshSubs = interval(2000).pipe(
        startWith(0),
        switchMap(() => {
            this.progress = 0;
            return this.service.obtenerTurnosPantalla(this.idPantalla);
        })
    ).subscribe({
        next: (res: any) => {
            let all = Array.isArray(res.data) ? res.data : (Array.isArray(res) ? res : []);
            
            // 1. Tickets en atención para el Banner Principal
            let nuevosLlamados = all.filter((t:any) => t.estado === 'EN_ATENCION');
            
            // Protección Extra: Evitar duplicados visuales en pantalla si hay un bug en BD
            nuevosLlamados = nuevosLlamados.filter((ticket: any, index: number, self: any[]) =>
                index === self.findIndex((t: any) => t.codigoTicket === ticket.codigoTicket)
            );
            
            // 2. Tickets en espera para la cola lateral
            this.cola = all.filter((t:any) => t.estado === 'EN_ESPERA');
            
            if (nuevosLlamados.length > 0) {
                const ticketActual = nuevosLlamados[0];
                const ticketAnterior = this.llamados.length > 0 ? this.llamados[0] : null;

                const haCambiadoId = !ticketAnterior || ticketAnterior.id !== ticketActual.id;
                const haSidoRellamado = ticketAnterior && ticketAnterior.idUltimoLlamado !== ticketActual.idUltimoLlamado;

                if (haCambiadoId || haSidoRellamado) {
                    this.currentRepeticion = 0;
                    this.anunciarVoz(ticketActual);

                    // NUEVO: Activar Alerta Visual Pop-up
                    this.ticketAlerta = ticketActual;
                    this.mostrarAlerta = true;
                    if (this.alertaTimeout) clearTimeout(this.alertaTimeout);
                    this.alertaTimeout = setTimeout(() => {
                        this.mostrarAlerta = false;
                    }, 6000); // 6 segundos de duración
                }
            } else {
                // EXTREMO: Si el servidor dice que ya no hay nadie siendo atendido, LIMPIAMOS pantalla
                if (this.llamados.length > 0) {
                    window.speechSynthesis.cancel();
                }
            }
            
            this.llamados = nuevosLlamados;
            this.animateProgress();
        }
    });
  }

  activarAudio() {
    this.audioActivado = true;
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const msg = new SpeechSynthesisUtterance('Audio activado correctamente');
        msg.lang = 'es-ES';
        window.speechSynthesis.speak(msg);
    }
    // Desmutear YouTube con reintentos en múltiples intervalos
    [0, 1000, 2000, 3000, 5000, 8000].forEach(delay => {
      setTimeout(() => this.unmuteYoutube(), delay);
    });
  }

  private unmuteYoutube() {
    const iframe = document.querySelector<HTMLIFrameElement>('iframe[src*="youtube.com/embed"]');
    if (iframe?.contentWindow) {
        // unMute con M mayúscula (API de YouTube es case-sensitive)
        iframe.contentWindow.postMessage('{"event":"command","func":"unMute","args":""}', '*');
        iframe.contentWindow.postMessage('{"event":"command","func":"setVolume","args":"100"}', '*');
        iframe.contentWindow.postMessage('{"event":"command","func":"playVideo","args":""}', '*');
    }
  }

  anunciarVoz(ticket: any) {
    if (!this.audioActivado) return;

    if ('speechSynthesis' in window && this.currentRepeticion < this.repeticionesVoz) {
        
        // 1. Limpiar cola anterior (Evita que se amontonen si el usuario da clics rápidos)
        if (this.currentRepeticion === 0) {
            window.speechSynthesis.cancel();
        }

        // 2. Play Ding-Dong de Alerta (Archivo externo de alta calidad)
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.volume = 0.5;
        audio.play().catch(e => console.warn("Error audio play:", e));

        // 3. Preparar mensaje con pequeña pausa para el timbre
        setTimeout(() => {
            const ciudadano = ticket.nombreCiudadano ? ticket.nombreCiudadano.toLowerCase() : '';
            const donde = ticket.ventanilla ? ticket.ventanilla : ticket.nombreArea;
            const text = `Atención, ticket ${ticket.codigoTicket}, ciudadano ${ciudadano}, acercarse a ${donde}`;
            
            const mensaje = new SpeechSynthesisUtterance(text);
            mensaje.lang = 'es-ES';
            mensaje.rate = 0.85;
            
            if (this.vocesPremium.length > 0) {
                mensaje.voice = this.vocesPremium[0];
            }

            mensaje.onend = () => {
                this.currentRepeticion++;
                if (this.currentRepeticion < this.repeticionesVoz) {
                    setTimeout(() => this.anunciarVoz(ticket), 1000);
                }
            };

            window.speechSynthesis.speak(mensaje);
        }, 1200); // El delay permite que se escuche el Ding primero
    }
  }

  animateProgress() {
    if (this.progressInterval) clearInterval(this.progressInterval);
    let current = 0;
    this.progressInterval = setInterval(() => {
        current += 2;
        this.progress = current;
        if (current >= 100) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
        }
    }, 100);
  }

  private iniciarRotacion() {
    if (this.campanaTimeout) clearTimeout(this.campanaTimeout);
    this.programarSiguienteCambio();
  }

  private programarSiguienteCambio() {
    if (this.campanaTimeout) clearTimeout(this.campanaTimeout);
    
    // Si no hay campañas, reintentar en 5 segundos
    if (this.campanas.length === 0) {
        this.campanaTimeout = setTimeout(() => this.programarSiguienteCambio(), 5000);
        return;
    }

    const duracion = (this.campanaActual?.duracion || 30) * 1000;
    
    this.campanaTimeout = setTimeout(() => {
        this.indexCampana = (this.indexCampana + 1) % this.campanas.length;
        this.campanaActual = this.campanas[this.indexCampana];
        this.videoError = false;
        this.programarSiguienteCambio();
    }, duracion);
  }

  ngOnDestroy() {
    this.timerSubs?.unsubscribe();
    this.autoRefreshSubs?.unsubscribe();
    this.campanaRefreshSubs?.unsubscribe();
    if (this.campanaTimeout) clearTimeout(this.campanaTimeout);
    if (this.progressInterval) clearInterval(this.progressInterval);
  }
}
