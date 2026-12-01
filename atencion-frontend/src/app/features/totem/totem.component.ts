import { Component, OnInit, inject, HostListener, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AtencionService } from '../../core/services/atencion.service';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import Keyboard from 'simple-keyboard';
import { ThemeService } from '../../core/services/theme.service';
import { timeout } from 'rxjs';

@Component({
  selector: 'app-totem',
  standalone: true,
  imports: [CommonModule, RouterModule, ToastModule, FormsModule],
  providers: [MessageService],
  encapsulation: ViewEncapsulation.None,
  template: `
    <!-- ENTORNO WEB (OCULTO DURANTE LA IMPRESIÓN CON NOPRINT) -->
    <div class="h-screen w-full flex flex-col items-center justify-center relative font-sans overflow-hidden selection:bg-emerald-500 selection:text-white p-4 noprint"
         [class.bg-slate-50]="themeService.theme() === 'light'"
         [class.bg-[#0B1120]]="themeService.theme() === 'dark'">
      
      <!-- BACKGROUND IMAGEN PROFESIONAL (ESTILO PREMIUM DARK) -->
      <div class="fixed inset-0 z-0" *ngIf="themeService.theme() === 'dark'">
          <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=2000" 
               alt="Background" 
               class="w-full h-full object-cover scale-105" />
          <div class="absolute inset-0 bg-slate-950/80 backdrop-blur-[4px]"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900/40 to-slate-950"></div>
      </div>
      
      <!-- FONDO MODO CLARO -->
      <div class="absolute inset-0 bg-gradient-to-br from-emerald-400/20 via-transparent to-green-500/20 z-0" *ngIf="themeService.theme() === 'light'"></div>

      <p-toast></p-toast>
      
      <!-- BOTÓN VOLVER AL HOME FLOTANTE -->
      <button [routerLink]="['/']" class="absolute top-8 left-8 w-14 h-14 rounded-2xl bg-white/10 dark:bg-white/10 backdrop-blur-xl border border-slate-300 dark:border-white/20 text-slate-800 dark:text-white hover:bg-emerald-600 dark:hover:bg-emerald-600 hover:text-white hover:border-emerald-400 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group z-50 cursor-pointer shadow-xl">
          <i class="pi pi-home text-2xl"></i>
          <span class="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 dark:bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">Inicio</span>
      </button>

      <!-- PASO 1: REGISTRO DE INGRESO (MODO ESCÁNER / MANUAL) -->
      <div *ngIf="step === 'ESCANEANDO'" 
           class="w-full max-w-4xl flex flex-col items-center animate-premium-entry relative z-10 transition-transform duration-500 ease-in-out"
           [ngClass]="{'md:-translate-y-24 -translate-y-32': showKeyboard && modoIngreso === 'MANUAL'}">
        
        <!-- HEADER EN NEGATIVO -->
        <div class="mb-10 text-center flex flex-col items-center">
            <div class="mb-6 flex items-center justify-center">
                <img *ngIf="empresa?.logo" [src]="empresa.logo" alt="Logo" class="max-h-24 w-auto object-contain select-none" />
                <img *ngIf="!empresa?.logo && empresa?.logotipo" [src]="empresa.logotipo" alt="Logotipo" class="max-h-24 w-auto object-contain select-none" />
                <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-20 h-20 bg-emerald-500/10 backdrop-blur-3xl rounded-[2rem] flex items-center justify-center border border-emerald-400/20">
                    <i class="pi pi-id-card text-4xl text-emerald-300"></i>
                </div>
            </div>
            <h1 class="text-4xl md:text-5xl font-black text-slate-800 dark:text-white tracking-tighter mb-2 drop-shadow-2xl uppercase">Registro de Ingreso</h1>
            <p class="text-emerald-700 dark:text-emerald-200 font-bold text-xs tracking-[0.4em] uppercase opacity-90 drop-shadow-lg">Identifíquese con su DNI para continuar</p>
        </div>

        <!-- FORM CARD GLASSMORPHISM -->
        <div class="w-full max-w-3xl bg-white dark:bg-white/5 backdrop-blur-[40px] p-8 md:p-14 rounded-[3.5rem] shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-slate-100 dark:border-white/10 relative overflow-hidden transition-colors duration-500">
           
           <div class="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>
           <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-green-500/10 rounded-full blur-[80px]"></div>

           <div class="space-y-10 relative z-10">
              
              <!-- TOGGLE ESTILO PREMIUM DARK/GLASS -->
              <div class="flex bg-slate-100 dark:bg-black/20 p-2 rounded-2xl border border-slate-200 dark:border-white/5 shadow-inner relative">
                  <button (click)="setModo('SCANNER')" 
                          class="flex-1 py-4 font-black border-none text-[11px] uppercase tracking-widest z-10 transition-all cursor-pointer rounded-xl flex items-center justify-center gap-3"
                          [ngClass]="modoIngreso === 'SCANNER' ? 'bg-emerald-600 text-white shadow-xl scale-105' : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'">
                      <i class="pi pi-barcode"></i> Escáner
                  </button>
                  <button (click)="setModo('MANUAL')" 
                          class="flex-1 py-4 font-black border-none text-[11px] uppercase tracking-widest z-10 transition-all cursor-pointer rounded-xl flex items-center justify-center gap-3"
                          [ngClass]="modoIngreso === 'MANUAL' ? 'bg-emerald-600 text-white shadow-xl scale-105' : 'bg-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white'">
                      <i class="pi pi-pencil"></i> DNI Manual
                  </button>
              </div>

              <!-- INPUT GIGANTE ANIMADO (SÓLO MODO MANUAL) -->
              <div *ngIf="modoIngreso === 'MANUAL'" class="flex flex-col gap-3 group relative">
                  <label class="text-[10px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.3em] ml-10 drop-shadow-sm opacity-80">Documento de Identidad (DNI)</label>
                  <div class="relative">
                      <input type="text" inputmode="none" [(ngModel)]="dniManual" placeholder="00000000" maxlength="8"
                             (click)="showKeyboard = true"
                             class="w-full p-8 text-center text-5xl md:text-6xl bg-slate-50 dark:bg-black/20 backdrop-blur-md border-2 border-slate-200 dark:border-white/5 rounded-[2.5rem] font-mono tracking-[0.5em] focus:border-emerald-500 focus:bg-white dark:focus:bg-black/30 focus:shadow-[0_0_50px_rgba(16,185,129,0.2)] transition-all text-slate-700 dark:text-white uppercase placeholder:text-slate-300 dark:placeholder:text-white/10 outline-none"
                             (ngModelChange)="onDniChange()"
                             (keyup.enter)="generarTurnoDirecto()"/>
                      <div class="absolute inset-y-0 left-8 flex items-center">
                          <i class="pi pi-user text-3xl text-slate-300 dark:text-white/10 group-focus-within:text-emerald-500 transition-colors"></i>
                      </div>
                  </div>
              </div>

              <!-- BOTÓN INICIAR TRÁMITE -->
              <button *ngIf="modoIngreso === 'MANUAL'" (click)="generarTurnoDirecto()" [disabled]="loading"
                      class="w-full p-6 text-lg rounded-2xl bg-emerald-600 border-none shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] hover:bg-emerald-500 hover:shadow-[0_25px_50px_-10px_rgba(16,185,129,0.6)] hover:-translate-y-1 transition-all duration-300 font-black text-white relative flex justify-center items-center gap-4 group/btn cursor-pointer active:scale-95">
                      <i *ngIf="loading" class="pi pi-spin pi-spinner"></i>
                      <span class="tracking-[0.2em]">{{ loading ? 'PROCESANDO...' : 'INICIAR TRÁMITE' }}</span>
                      <i class="pi pi-arrow-right group-hover/btn:translate-x-2 transition-transform"></i>
              </button>

              <!-- BOTÓN CONTINUAR SIN DNI (PÚBLICO GENERAL) -->
              <button *ngIf="modoIngreso === 'MANUAL'" (click)="generarTurnoDirecto(true)" [disabled]="loading"
                      class="w-full mt-2 p-4 text-sm rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:bg-slate-200 dark:hover:bg-white/10 transition-all duration-300 font-bold text-slate-500 dark:text-slate-400 relative flex justify-center items-center gap-3 cursor-pointer">
                      <i class="pi pi-users"></i>
                      <span>Continuar sin DNI (Público General)</span>
              </button>

              <!-- AVISO MODO ESCÁNER PROFESIONAL -->
              <div *ngIf="modoIngreso === 'SCANNER'" class="w-full text-center p-6 bg-emerald-50 dark:bg-emerald-400/10 rounded-[2rem] border border-emerald-200 dark:border-emerald-400/20 animate-premium-entry shadow-inner h-32 flex flex-col items-center justify-center">
                  <div class="flex items-center gap-4">
                      <div class="relative">
                          <i class="pi pi-barcode text-4xl text-emerald-500 dark:text-emerald-400"></i>
                          <div class="absolute inset-0 bg-emerald-400/50 blur-lg rounded-full opacity-50"></div>
                      </div>
                      <div class="text-left">
                          <p class="text-sm font-black text-slate-700 dark:text-white tracking-widest uppercase mb-1">Esperando Escaneo...</p>
                          <p class="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-[0.2em] animate-pulse">Pase el código de barras frente al lector</p>
                      </div>
                  </div>
              </div>
           </div>
        </div>
      </div>

      <!-- VISTA DE TICKET GENERADO (STUNNING PREMIUM GLASS) -->
      <div *ngIf="step === 'TICKET'" class="relative z-10 flex flex-col items-center justify-center w-full max-w-xl px-6 animate-premium-entry">
          <div class="w-full bg-white rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.4)] border border-slate-100/80 p-12 text-center relative overflow-hidden flex flex-col items-center">
              
              <div class="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-6 border border-green-100 shadow-inner">
                  <i class="pi pi-check-circle text-4xl animate-bounce"></i>
              </div>

              <h2 class="text-slate-400 font-bold text-base mb-2 uppercase tracking-[0.2em]">Su turno es</h2>
              
              <h1 class="text-8xl font-black text-blue-600 mb-4 tracking-tighter">{{ ticketGenerado?.codigoTicket }}</h1>
              
              <p class="text-slate-800 font-black text-2xl uppercase tracking-tight mb-2">{{ ticketGenerado?.areaNombre }}</p>
              <p class="text-slate-400 font-medium text-sm mb-8">{{ ticketGenerado?.fechaHora | date:'mediumTime' }}</p>

              <div class="w-full bg-slate-50 p-4 rounded-xl border border-slate-100 mb-4 animate-pulse">
                 <p class="text-slate-600 font-bold text-sm">Por favor tome su ticket impreso</p>
              </div>

              <!-- Efecto Ticket Recortado -->
              <div class="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-100 dark:bg-slate-950 rounded-full border-r border-slate-100 shadow-inner"></div>
              <div class="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-100 dark:bg-slate-950 rounded-full border-l border-slate-100 shadow-inner"></div>
          </div>

          <p class="mt-8 text-slate-300 font-bold italic animate-pulse tracking-wide text-xs">Regresando al inicio automáticamente...</p>
      </div>

      <!-- TECLADO SIMPLE-KEYBOARD -->
      <div class="fixed bottom-0 left-0 right-0 z-[9999] premium-keyboard-container flex flex-col items-center transform transition-transform duration-300 ease-out pt-3 pb-6" 
           [class.translate-y-full]="!showKeyboard"
           [class.translate-y-0]="showKeyboard"
           [class.light]="themeService.theme() === 'light'"
           [class.dark]="themeService.theme() === 'dark'"
           [ngClass]="showKeyboard && modoIngreso === 'MANUAL' && step === 'ESCANEANDO' ? 'translate-y-0' : 'translate-y-full'">
          
          <div class="w-full px-2 sm:px-4 md:px-6 flex flex-col w-full mx-auto">
              <!-- Barra superior / Cerrar -->
              <div class="flex justify-between items-center px-2 mb-3">
                  <span class="text-slate-600 text-[10px] md:text-xs font-bold uppercase tracking-widest">Teclado Virtual</span>
                  <button (click)="showKeyboard = false" class="text-slate-700 hover:text-slate-950 bg-slate-200/80 hover:bg-slate-300/90 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm border border-slate-400/30 flex items-center gap-1">
                      CERRAR <i class="pi pi-chevron-down text-[10px]"></i>
                  </button>
              </div>
              <div class="simple-keyboard totem-keyboard text-black"></div>
          </div>
      </div>

    </div>

    <!-- TICKET OCULTO PARA IMPRESIÓN TÉRMICA (SEPARADO DE NOPRINT) -->
    <div id="printable-ticket" class="hidden-print" *ngIf="ticketGenerado">
        <div class="ticket-header">
            <h2 style="margin: 0; font-size: 14pt; font-weight: 800; color: black !important;">MUNICIPALIDAD</h2>
            <p style="margin: 0; font-size: 9pt; font-weight: 600; color: black !important;">CENTRO DE ATENCIÓN</p>
        </div>
        
        <hr style="border: none; border-top: 1px dashed black; margin: 4mm 0;">
        
        <div class="ticket-body" style="text-align: center;">
            <p style="margin: 0; font-size: 10pt; font-weight: 700; color: black !important;">TICKET DE TURNO</p>
            <h1 style="margin: 4mm 0; font-size: 44pt; font-weight: 900; letter-spacing: -2px; color: black !important; line-height: 1;">{{ ticketGenerado.codigoTicket }}</h1>
            <p style="margin: 0; font-size: 12pt; font-weight: 800; text-transform: uppercase; color: black !important;">{{ ticketGenerado.areaNombre }}</p>
            <p style="margin: 4mm 0; font-size: 8pt; font-weight: 500; color: #444 !important;">{{ ticketGenerado.fechaHora | date:'dd/MM/yyyy h:mm a' }}</p>
        </div>

        <hr style="border: none; border-top: 1px dashed black; margin: 4mm 0;">

        <div class="ticket-footer" style="text-align: center;">
            <p style="margin: 0; font-size: 9pt; font-weight: 700; color: black !important;">POR FAVOR ESPERE SU TURNO</p>
            <p style="margin: 1mm 0; font-size: 8pt; font-weight: 500; color: #444 !important;">Observe las pantallas de llamado</p>
        </div>
    </div>
  `,
  styles: [`
    .animate-premium-entry {
        animation: premiumEntry 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes premiumEntry {
        0% { opacity: 0; transform: translateY(15px) scale(0.98); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    .animate-scan-line {
        animation: scanLine 3s infinite linear;
    }
    @keyframes scanLine {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(100%); }
    }

    /* ESTILOS DE IMPRESIÓN EXCLUSIVOS */
    @media print {
        @page {
            size: 80mm auto;
            margin: 0;
        }
        body {
            background: white !important;
            color: black !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
        }
        .noprint, .noprint * {
            display: none !important;
        }
        #printable-ticket {
            display: block !important;
            visibility: visible !important;
            width: 72mm !important;
            margin: 0 auto !important;
            padding: 5mm 3mm !important;
            background: white !important;
            color: black !important;
            font-family: 'Courier New', Courier, monospace !important;
            text-align: center !important;
            box-sizing: border-box !important;
        }
        .ticket-header h1 { font-size: 16pt !important; margin: 0 !important; padding: 0 !important; font-weight: 900 !important; }
        .ticket-header p { font-size: 9pt !important; margin: 2mm 0 !important; }
        .ticket-code { font-size: 32pt !important; font-weight: 900 !important; margin: 4mm 0 !important; border: 2px solid black !important; padding: 2mm !important; }
        .ticket-area { font-size: 11pt !important; font-weight: bold !important; text-transform: uppercase !important; }
        .ticket-info { font-size: 8pt !important; margin: 3mm 0 !important; text-align: left !important; }
        .ticket-footer { font-size: 8pt !important; margin-top: 4mm !important; border-top: 1px dashed black !important; padding-top: 2mm !important; }
    }
    .hidden-print { display: none; }

    /* =====================================================
       KEYBOARD THEME — LIGHT MODE (iOS-inspired)
       White keys on soft grey — injected after library CSS
       ===================================================== */
    .premium-keyboard-container.light,
    html:not(.dark-mode) .premium-keyboard-container {
        background: rgba(209, 212, 218, 0.98) !important;
        border-top: 1px solid rgba(255,255,255,0.6) !important;
        box-shadow: 0 -6px 24px rgba(0,0,0,0.12) !important;
    }
    html:not(.dark-mode) .premium-keyboard-container .text-slate-600 { color: #64748b !important; }

    .premium-keyboard-container.light .hg-theme-default .hg-button,
    html:not(.dark-mode) .premium-keyboard-container .hg-theme-default .hg-button {
        background: #ffffff !important;
        color: #1a1a1a !important;
        border-bottom: 1px solid #9ca3af !important;
        border-radius: 8px !important;
        box-shadow: 0 1px 0 #9ca3af !important;
    }
    .premium-keyboard-container.light .hg-theme-default .hg-button:active,
    .premium-keyboard-container.light .hg-theme-default .hg-button.hg-activeButton,
    html:not(.dark-mode) .premium-keyboard-container .hg-theme-default .hg-button:active,
    html:not(.dark-mode) .premium-keyboard-container .hg-theme-default .hg-button.hg-activeButton {
        background: #adb5bd !important;
        box-shadow: none !important;
        border-bottom-color: transparent !important;
        transform: translateY(1px) !important;
    }
    .premium-keyboard-container.light .hg-theme-default .hg-button.hg-functionBtn,
    html:not(.dark-mode) .premium-keyboard-container .hg-theme-default .hg-button.hg-functionBtn {
        background: #b0b8c4 !important;
        color: #1a1a1a !important;
        border-bottom: 1px solid #7a8492 !important;
        box-shadow: 0 1px 0 #7a8492 !important;
        font-size: 1rem !important;
    }
    .premium-keyboard-container.light .hg-theme-default .hg-button.hg-button-space,
    html:not(.dark-mode) .premium-keyboard-container .hg-theme-default .hg-button.hg-button-space {
        background: #ffffff !important;
    }

    /* =====================================================
       KEYBOARD THEME — DARK MODE (Solid Dark requested)
       ===================================================== */
    .premium-keyboard-container.dark,
    .premium-keyboard-container.always-dark,
    html.dark-mode .premium-keyboard-container {
        background: #0B1120 !important;
        border-top: 1px solid #1E293B !important;
        box-shadow: 0 -8px 32px rgba(0,0,0,0.8) !important;
    }
    .premium-keyboard-container.dark .text-slate-600,
    .premium-keyboard-container.always-dark .text-slate-600,
    html.dark-mode .premium-keyboard-container .text-slate-600 {
        color: #64748B !important;
    }

    /* Dark: keyboard wrapper background (remove white gap) */
    .premium-keyboard-container.dark .hg-theme-default,
    .premium-keyboard-container.always-dark .hg-theme-default,
    html.dark-mode .premium-keyboard-container .hg-theme-default {
        background: transparent !important;
    }

    /* Dark: close button */
    .premium-keyboard-container.dark > div > div > button,
    .premium-keyboard-container.always-dark > div > div > button,
    html.dark-mode .premium-keyboard-container > div > div > button {
        background: #1E293B !important;
        color: #E2E8F0 !important;
        border-color: #334155 !important;
    }

    /* Dark: ALL regular keys — solid dark with white text */
    .premium-keyboard-container.dark .hg-theme-default .hg-button,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button {
        background: #1A2234 !important;
        color: #ffffff !important;
        border: none !important;
        border-radius: 8px !important;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15) !important;
        text-shadow: none !important;
        font-weight: 500 !important;
    }
    .premium-keyboard-container.dark .hg-theme-default .hg-button:hover,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button:hover,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button:hover {
        background: #27334B !important;
    }
    .premium-keyboard-container.dark .hg-theme-default .hg-button:active,
    .premium-keyboard-container.dark .hg-theme-default .hg-button.hg-activeButton,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button:active,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button.hg-activeButton,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button:active,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button.hg-activeButton {
        background: #10B981 !important;
        border-color: #059669 !important;
        color: #ffffff !important;
        transform: scale(0.96) !important;
        box-shadow: none !important;
    }

    /* Dark: function/special keys */
    .premium-keyboard-container.dark .hg-theme-default .hg-button.hg-functionBtn,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button.hg-functionBtn,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button.hg-functionBtn {
        background: #141A28 !important;
        color: #94A3B8 !important;
        font-size: 1.1rem !important;
    }
    .premium-keyboard-container.dark .hg-theme-default .hg-button.hg-button-space,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button.hg-button-space,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button.hg-button-space {
        background: #1A2234 !important;
        color: #ffffff !important;
    }
    .premium-keyboard-container.dark .hg-theme-default .hg-button.hg-functionBtn:active,
    .premium-keyboard-container.always-dark .hg-theme-default .hg-button.hg-functionBtn:active,
    html.dark-mode .premium-keyboard-container .hg-theme-default .hg-button.hg-functionBtn:active {
        background: #10B981 !important;
        color: #ffffff !important;
    }

    /* Dark: numeric keys */
    .premium-keyboard-container.dark .hg-theme-default.hg-layout-numbers .hg-button,
    .premium-keyboard-container.always-dark .hg-theme-default.hg-layout-numbers .hg-button,
    html.dark-mode .premium-keyboard-container .hg-theme-default.hg-layout-numbers .hg-button {
        background: #1A2234 !important;
        color: #ffffff !important;
        border: none !important;
        font-size: 1.4rem !important;
        font-weight: 600 !important;
        border-radius: 10px !important;
        box-shadow: 0 2px 4px rgba(0,0,0,0.15) !important;
    }
    .premium-keyboard-container.dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-bksp,
    .premium-keyboard-container.dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-enter,
    .premium-keyboard-container.dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-abc,
    .premium-keyboard-container.always-dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-bksp,
    .premium-keyboard-container.always-dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-enter,
    .premium-keyboard-container.always-dark .hg-theme-default.hg-layout-numbers .hg-button.hg-button-abc,
    html.dark-mode .premium-keyboard-container .hg-theme-default.hg-layout-numbers .hg-button.hg-button-bksp,
    html.dark-mode .premium-keyboard-container .hg-theme-default.hg-layout-numbers .hg-button.hg-button-enter,
    html.dark-mode .premium-keyboard-container .hg-theme-default.hg-layout-numbers .hg-button.hg-button-abc {
        background: #141A28 !important;
        color: #94A3B8 !important;
        font-size: 1.1rem !important;
    }
    .premium-keyboard-container.dark .hg-theme-default.hg-layout-numbers .hg-button:active,
    .premium-keyboard-container.always-dark .hg-theme-default.hg-layout-numbers .hg-button:active,
    html.dark-mode .premium-keyboard-container .hg-theme-default.hg-layout-numbers .hg-button:active {
        background: #10B981 !important;
        color: #ffffff !important;
        transform: scale(0.95) !important;
    }
  `]
})
export class TotemComponent implements OnInit {
  private service = inject(AtencionService);
  private msg = inject(MessageService);
  themeService = inject(ThemeService);

  rootAreas: any[] = [];
  step: 'ESCANEANDO' | 'TICKET' = 'ESCANEANDO';
  modoIngreso: 'SCANNER' | 'MANUAL' = 'MANUAL';
  ticketGenerado: any = null;
  dniCapturado: string = '';
  dniManual: string = '';
  private scanBuffer: string = '';
  private scanTimer: any;
  loading = true;
  resetTimer: any;
  empresa: any = null;

  showKeyboard = false;
  keyboard!: Keyboard;

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.step !== 'ESCANEANDO') return;
    if (this.modoIngreso === 'SCANNER') {
      if (event.key === 'Enter') {
        if (this.scanBuffer.length >= 8) {
          this.dniCapturado = this.scanBuffer;
          this.scanBuffer = '';
          this.generarTurnoDirecto();
        }
        this.scanBuffer = '';
      } else if (event.key.length === 1 && /[0-9]/.test(event.key)) {
        this.scanBuffer += event.key;
        if (this.scanTimer) clearTimeout(this.scanTimer);
        this.scanTimer = setTimeout(() => this.scanBuffer = '', 200);
      }
    }
  }

  ngOnInit() {
    this.cargarAreas();
    this.service.obtenerEmpresaPublico().subscribe({
      next: (res) => this.empresa = res,
      error: (err) => console.error("Error cargando empresa en totem:", err)
    });

    // Inicializar el teclado virtual
    setTimeout(() => {
        this.keyboard = new Keyboard('.totem-keyboard', {
            onChange: input => this.onChangeKeyboard(input),
            onKeyPress: button => this.onKeyPress(button),
            layoutName: "default",
            layout: {
                default: [
                    "q w e r t y u i o p",
                    "a s d f g h j k l",
                    "{shift} z x c v b n m {bksp}",
                    "{numbers} {emoji} {space} {enter}"
                ],
                shift: [
                    "Q W E R T Y U I O P",
                    "A S D F G H J K L",
                    "{shift} Z X C V B N M {bksp}",
                    "{numbers} {emoji} {space} {enter}"
                ],
                numbers: [
                    "7 8 9 # {bksp}",
                    "4 5 6 - )",
                    "1 2 3 + (",
                    "0 . * {abc} {enter}"
                ]
            },
            display: {
                "{bksp}": "⌫",
                "{enter}": "↵",
                "{shift}": "⇧",
                "{numbers}": "123",
                "{abc}": "abc",
                "{space}": " ",
                "{emoji}": "😀"
            }
        });
    }, 500);
  }

  onChangeKeyboard(input: string) {
      if (input.length <= 8) {
          this.dniManual = input;
          this.onDniChange();
      }
  }

  onKeyPress(button: string) {
      if (button === "{shift}") this.handleShift();
      if (button === "{numbers}") this.keyboard.setOptions({ layoutName: "numbers" });
      if (button === "{abc}") this.keyboard.setOptions({ layoutName: "default" });
      if (button === "{hide}") this.showKeyboard = false;
      if (button === "{enter}") {
          this.showKeyboard = false;
          this.generarTurnoDirecto();
      }
  }

  handleShift() {
      let currentLayout = this.keyboard.options.layoutName;
      let shiftToggle = currentLayout === "default" ? "shift" : "default";
      this.keyboard.setOptions({ layoutName: shiftToggle });
  }

  setModo(modo: 'SCANNER' | 'MANUAL') {
    this.modoIngreso = modo;
    this.dniManual = '';
    this.dniCapturado = '';
    this.scanBuffer = '';
    if (modo === 'MANUAL') {
      this.showKeyboard = true;
    } else {
      this.showKeyboard = false;
    }
    if (this.keyboard) this.keyboard.clearInput();
  }

  onDniChange() {
    if (this.dniManual) {
        this.dniManual = this.dniManual.replace(/\D/g, ''); // Solo permitir números
    }
    if (this.keyboard) this.keyboard.setInput(this.dniManual);
  }

  clearDni() {
    this.dniManual = '';
    if (this.keyboard) this.keyboard.clearInput();
  }

  private cargarAreas() {
    this.service.obtenerArbolAreas().subscribe({
      next: (data) => {
        this.rootAreas = data;
        this.loading = false;
      },
      error: () => {
        this.msg.add({ severity: 'error', summary: 'Error', detail: 'No hay conexión con el servidor' });
        this.loading = false;
      }
    });
  }

  generarTurnoDirecto(sinDni: boolean = false) {
    if (this.loading) return;

    let dni = this.dniManual || this.dniCapturado;
    
    if (sinDni) {
      dni = '00000000'; // DNI Genérico
    } else {
      if (!dni || dni.length < 8) {
        this.msg.add({ severity: 'warn', summary: 'DNI Inválido', detail: 'Por favor ingrese un DNI válido de 8 dígitos.' });
        return;
      }
    }
    
    this.dniCapturado = dni;

    // Buscar área de Atención General recorriendo todo el árbol (incluyendo hijas)
    const flatAreas: any[] = [];
    const flattener = (items: any[]) => {
      for (const item of items) {
        flatAreas.push(item);
        if (item.hijas && item.hijas.length > 0) {
          flattener(item.hijas);
        }
      }
    };
    flattener(this.rootAreas);

    let area = flatAreas.find(a =>
      a.nombre?.toLowerCase().includes('atención general') ||
      a.nombre?.toLowerCase().includes('atencion general')
    );
    if (!area) {
      area = flatAreas.find(a => a.nombre?.toLowerCase().includes('general'));
    }
    if (!area && this.rootAreas.length > 0) {
      area = this.rootAreas[0];
    }

    if (!area) {
      this.msg.add({ severity: 'error', summary: 'No hay áreas', detail: 'Por favor espere a que se carguen las áreas.' });
      return;
    }

    this.loading = true;
    this.msg.add({ severity: 'info', summary: 'Procesando', detail: 'Generando ticket...' });

    this.service.generarTurno(dni, area.idArea).pipe(timeout(2500)).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.ticketGenerado = {
          codigoTicket: res.data.codigoTicket,
          areaNombre: area.nombre,
          fechaHora: new Date()
        };
        this.step = 'TICKET';

        // Ejecutar la impresión física
        setTimeout(() => {
          window.print();
        }, 500);

        // Auto-retorno al inicio
        if (this.resetTimer) clearTimeout(this.resetTimer);
        this.resetTimer = setTimeout(() => this.resetTotem(), 8000);
      },
      error: (err) => {
        this.loading = false;
        this.msg.add({ severity: 'warn', summary: 'DNI No Encontrado', detail: 'Por favor, vuelva a ingresar un DNI válido.' });
        this.clearDni();
      }
    });
  }

  resetTotem() {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.step = 'ESCANEANDO';
    this.ticketGenerado = null;
    this.dniCapturado = '';
    this.dniManual = '';
    this.scanBuffer = '';
    this.showKeyboard = false;
    if (this.keyboard) this.keyboard.clearInput();
  }
}
