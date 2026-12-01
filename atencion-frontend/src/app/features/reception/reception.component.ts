import { Component, OnInit, inject, ViewChild, ElementRef, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AtencionService } from '../../core/services/atencion.service';
import printJS from 'print-js';
import { ThemeService } from '../../core/services/theme.service';
import { jsPDF } from 'jspdf';

// PrimeNG
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { ToastModule } from 'primeng/toast';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import Keyboard from 'simple-keyboard';

@Component({
  selector: 'app-reception',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule,
    InputTextModule, 
    ButtonModule, 
    SelectModule, 
    CardModule, 
    MessageModule,
    ToastModule,
    TagModule
  ],
  providers: [MessageService],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="h-screen w-full flex flex-col items-center justify-center relative font-sans overflow-hidden selection:bg-emerald-500 selection:text-white p-4">
      
      <!-- BACKGROUND IMAGEN PROFESIONAL (ESTILO PREMIUM) -->
      <div class="fixed inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&q=80&w=2000" 
               alt="Background" 
               class="w-full h-full object-cover scale-105" />
          <!-- Overlay mucho más oscuro para que lo de adelante resalte al máximo -->
          <div class="absolute inset-0 bg-slate-950/70 backdrop-blur-[3px]"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900/40 to-slate-950"></div>
      </div>

      <p-toast></p-toast>
      
      <!-- BOTON VOLVER AL HOME FLOTANTE (Solo en búsqueda) -->
      <button *ngIf="step === 'SEARCH'" (click)="irAHome()" class="absolute top-8 left-8 w-14 h-14 rounded-2xl bg-white/10 dark:bg-white/10 backdrop-blur-xl border border-slate-300 dark:border-white/20 text-slate-800 dark:text-white hover:bg-emerald-600 dark:hover:bg-emerald-600 hover:text-white hover:border-emerald-400 hover:scale-110 active:scale-95 transition-all flex items-center justify-center group z-50 cursor-pointer shadow-xl">
          <i class="pi pi-home text-2xl"></i>
          <span class="absolute left-full ml-4 px-3 py-1.5 bg-slate-800 dark:bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">Inicio</span>
      </button>

      <!-- PASO 1: SEARCH (INMERSIVO) -->
      <div *ngIf="step === 'SEARCH'" 
           class="w-full max-w-4xl flex flex-col items-center animate-premium-entry relative z-10 transition-transform duration-500 ease-in-out"
           [ngClass]="{
             'md:-translate-y-24 -translate-y-32': showKeyboard && modoIngreso === 'MANUAL',
             'md:-translate-y-32 -translate-y-44': showKeyboard && modoIngreso === 'EXTRANJERO'
           }">
        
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
        <div class="w-full max-w-3xl bg-white/5 backdrop-blur-[40px] p-8 md:p-14 rounded-[3.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.5)] border border-white/10 relative overflow-hidden">
           
           <div class="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>
           <div class="absolute -bottom-24 -left-24 w-64 h-64 bg-green-500/10 rounded-full blur-[80px]"></div>

           <div class="space-y-8 relative z-10">
              
              <!-- TOGGLE ESTILO PREMIUM DARK/GLASS -->
              <div class="flex bg-black/20 p-2 rounded-2xl border border-white/5 shadow-inner relative">
                  <button (click)="setModo('SCANNER')" 
                          [style.background]="modoIngreso === 'SCANNER' ? '#10b981' : 'transparent'"
                          class="flex-1 py-3 font-black border-none text-[11px] uppercase tracking-widest z-10 transition-all cursor-pointer rounded-xl flex items-center justify-center gap-3"
                          [ngClass]="modoIngreso === 'SCANNER' ? 'text-white shadow-xl scale-105' : 'text-slate-400 hover:text-white'">
                      <i class="pi pi-barcode"></i> Escáner
                  </button>
                  <button (click)="setModo('MANUAL')" 
                          [style.background]="modoIngreso === 'MANUAL' ? '#10b981' : 'transparent'"
                          class="flex-1 py-3 font-black border-none text-[11px] uppercase tracking-widest z-10 transition-all cursor-pointer rounded-xl flex items-center justify-center gap-3"
                          [ngClass]="modoIngreso === 'MANUAL' ? 'text-white shadow-xl scale-105' : 'text-slate-400 hover:text-white'">
                      <i class="pi pi-pencil"></i> DNI Manual
                  </button>
                  <button (click)="setModo('EXTRANJERO')" 
                          [style.background]="modoIngreso === 'EXTRANJERO' ? '#6366f1' : 'transparent'"
                          class="flex-1 py-3 font-black border-none text-[11px] uppercase tracking-widest z-10 transition-all cursor-pointer rounded-xl flex items-center justify-center gap-2"
                          [ngClass]="modoIngreso === 'EXTRANJERO' ? 'text-white shadow-xl scale-105' : 'text-slate-400 hover:text-white'">
                      🌐 Extranjero
                  </button>
              </div>

              <!-- MODO DNI: INPUT GIGANTE ANIMADO -->
              <ng-container *ngIf="modoIngreso === 'MANUAL' || modoIngreso === 'SCANNER'">
                <div class="flex flex-col gap-3 group relative">
                    <label class="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] ml-10 drop-shadow-sm opacity-80">Documento de Identidad (DNI)</label>
                    <div class="relative">
                        <input #dniInput type="text" pInputText [(ngModel)]="dni" placeholder="00000000" maxlength="8"
                               (click)="showKeyboard = true"
                               class="w-full !p-8 !text-center !text-6xl !bg-black/20 !backdrop-blur-md !border-2 !border-white/5 !rounded-[2.5rem] font-mono tracking-[0.5em] focus:!border-emerald-500 focus:!bg-black/30 focus:!shadow-[0_0_50px_rgba(16,185,129,0.2)] transition-all text-white uppercase placeholder:text-white/10"
                               (ngModelChange)="onDniChange()"
                               (keyup.enter)="buscarCiudadano()"/>
                        <div class="absolute inset-y-0 left-8 flex items-center">
                            <i class="pi pi-user text-3xl text-white/10 group-focus-within:text-emerald-500 transition-colors"></i>
                        </div>
                    </div>
                </div>

                <!-- BOTON CONTINUAR NEÓN -->
                <button *ngIf="modoIngreso === 'MANUAL'" pButton pRipple (click)="buscarCiudadano()" [loading]="loadingSearch"
                        style="background: #10b981;"
                        class="w-full !p-6 !text-lg !rounded-2xl !border-none !shadow-[0_20px_40px_-10px_rgba(16,185,129,0.4)] hover:!bg-emerald-500 hover:!shadow-[0_25px_50px_-10px_rgba(16,185,129,0.6)] hover:-translate-y-1 transition-all duration-300 font-black text-white relative flex justify-center items-center gap-4 group/btn">
                        <span class="tracking-[0.2em]">INICIAR TRÁMITE</span>
                        <i class="pi pi-arrow-right group-hover/btn:translate-x-2 transition-transform"></i>
                </button>

                <!-- AVISO MODO ESCÁNER PROFESIONAL -->
                <div *ngIf="modoIngreso === 'SCANNER'" class="w-full text-center p-6 bg-emerald-400/10 rounded-[2rem] border border-emerald-400/20 animate-premium-entry shadow-inner h-24 flex flex-col items-center justify-center">
                    <div class="flex items-center gap-4">
                        <div class="relative">
                            <i class="pi pi-barcode text-4xl text-emerald-400"></i>
                            <div class="absolute inset-0 bg-emerald-400/50 blur-lg rounded-full opacity-50"></div>
                        </div>
                        <div class="text-left">
                            <p class="text-sm font-black text-white tracking-widest uppercase mb-1">Esperando Escaneo...</p>
                            <p class="text-[9px] text-emerald-400 font-bold uppercase tracking-[0.2em] animate-pulse">Aproxime el código de barras</p>
                        </div>
                    </div>
                </div>
              </ng-container>

              <!-- MODO EXTRANJERO: FORMULARIO PASO A PASO -->
              <ng-container *ngIf="modoIngreso === 'EXTRANJERO'">

                <!-- Indicador de pasos -->
                <div class="flex items-center justify-center gap-3">
                  <div *ngFor="let p of [1,2,3,4]; let i = index"
                       class="flex items-center gap-2">
                    <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all duration-300"
                         [ngClass]="extPaso > p ? 'bg-indigo-500 text-white' : (extPaso === p ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/30' : 'bg-white/10 text-white/30')">{{ p }}</div>
                    <div *ngIf="i < 3" class="w-8 h-px" [ngClass]="extPaso > p ? 'bg-indigo-400' : 'bg-white/10'"></div>
                  </div>
                </div>

                <!-- Paso 1: Carnet -->
                <div *ngIf="extPaso === 1" class="flex flex-col gap-3 group relative">
                  <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] ml-10">Nro. Carnet de Extranjería (9-12 dígitos)</label>
                  <div class="relative">
                    <input type="text" pInputText [(ngModel)]="extCarnet" placeholder="000000000" maxlength="12"
                           (click)="activarCampoExtranjero('carnet')"
                           class="w-full !p-8 !text-center !text-5xl !bg-black/20 !backdrop-blur-md !border-2 !border-white/5 !rounded-[2.5rem] font-mono tracking-[0.4em] focus:!border-indigo-500 focus:!shadow-[0_0_50px_rgba(99,102,241,0.2)] transition-all text-white uppercase placeholder:text-white/10"
                           (ngModelChange)="onExtCarnetChange()"/>
                    <div class="absolute inset-y-0 left-8 flex items-center">
                      <i class="pi pi-id-card text-3xl text-white/10 group-focus-within:text-indigo-500 transition-colors"></i>
                    </div>
                  </div>
                  <p class="text-[10px] text-white/40 text-center">El Carnet de Extranjería peruano tiene 9 dígitos</p>
                  <button pButton pRipple (click)="extSiguientePaso()"
                          [disabled]="extCarnet.length < 9"
                          style="background: #6366f1;"
                          class="w-full !p-5 !text-base !rounded-2xl !border-none font-black text-white flex justify-center items-center gap-3 transition-all disabled:opacity-40 cursor-pointer">
                    SIGUIENTE <i class="pi pi-arrow-right"></i>
                  </button>
                </div>

                <!-- Paso 2: Nombres -->
                <div *ngIf="extPaso === 2" class="flex flex-col gap-3 group relative">
                  <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] ml-10">Nombres</label>
                  <div class="relative">
                    <input type="text" pInputText [(ngModel)]="extNombres" placeholder="Ingrese sus nombres"
                           (click)="activarCampoExtranjero('nombres')"
                           class="w-full !p-6 !text-center !text-3xl !bg-black/20 !backdrop-blur-md !border-2 !border-white/5 !rounded-[2.5rem] font-mono tracking-wide focus:!border-indigo-500 focus:!shadow-[0_0_50px_rgba(99,102,241,0.2)] transition-all text-white uppercase placeholder:text-white/10"
                           (ngModelChange)="syncKeyboardExt()"/>
                    <div class="absolute inset-y-0 left-8 flex items-center">
                      <i class="pi pi-user text-2xl text-white/10 group-focus-within:text-indigo-500 transition-colors"></i>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <button pButton (click)="extPaso = 1" class="flex-1 !p-4 !rounded-2xl !border !border-white/10 !bg-white/5 text-white !text-xs font-bold cursor-pointer"><i class="pi pi-arrow-left mr-2"></i>Atrás</button>
                    <button pButton pRipple (click)="extSiguientePaso()"
                            [disabled]="extNombres.trim().length < 2"
                            style="background: #6366f1;"
                            class="flex-1 !p-4 !rounded-2xl !border-none font-black text-white flex justify-center items-center gap-2 transition-all disabled:opacity-40 cursor-pointer">
                      SIGUIENTE <i class="pi pi-arrow-right"></i>
                    </button>
                  </div>
                </div>

                <!-- Paso 3: Apellidos -->
                <div *ngIf="extPaso === 3" class="flex flex-col gap-3 group relative">
                  <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] ml-10">Apellidos</label>
                  <div class="relative">
                    <input type="text" pInputText [(ngModel)]="extApellidos" placeholder="Ingrese sus apellidos"
                           (click)="activarCampoExtranjero('apellidos')"
                           class="w-full !p-6 !text-center !text-3xl !bg-black/20 !backdrop-blur-md !border-2 !border-white/5 !rounded-[2.5rem] font-mono tracking-wide focus:!border-indigo-500 focus:!shadow-[0_0_50px_rgba(99,102,241,0.2)] transition-all text-white uppercase placeholder:text-white/10"
                           (ngModelChange)="syncKeyboardExt()"/>
                    <div class="absolute inset-y-0 left-8 flex items-center">
                      <i class="pi pi-user text-2xl text-white/10 group-focus-within:text-indigo-500 transition-colors"></i>
                    </div>
                  </div>
                  <div class="flex gap-3">
                    <button pButton (click)="extPaso = 2" class="flex-1 !p-4 !rounded-2xl !border !border-white/10 !bg-white/5 text-white !text-xs font-bold cursor-pointer"><i class="pi pi-arrow-left mr-2"></i>Atrás</button>
                    <button pButton pRipple (click)="extSiguientePaso()"
                            [disabled]="extApellidos.trim().length < 2"
                            style="background: #6366f1;"
                            class="flex-1 !p-4 !rounded-2xl !border-none font-black text-white flex justify-center items-center gap-2 transition-all disabled:opacity-40 cursor-pointer">
                      SIGUIENTE <i class="pi pi-arrow-right"></i>
                    </button>
                  </div>
                </div>

                <!-- Paso 4: País + Confirmar -->
                <div *ngIf="extPaso === 4" class="flex flex-col gap-3 group relative">
                  <label class="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] ml-10">País de origen (opcional)</label>
                  <div class="relative">
                    <input type="text" pInputText [(ngModel)]="extPais" placeholder="Ej: Venezuela, Colombia..."
                           (click)="activarCampoExtranjero('pais')"
                           class="w-full !p-6 !text-center !text-2xl !bg-black/20 !backdrop-blur-md !border-2 !border-white/5 !rounded-[2.5rem] font-mono tracking-wide focus:!border-indigo-500 focus:!shadow-[0_0_50px_rgba(99,102,241,0.2)] transition-all text-white uppercase placeholder:text-white/10"
                           (ngModelChange)="syncKeyboardExt()"/>
                    <div class="absolute inset-y-0 left-8 flex items-center">
                      <i class="pi pi-globe text-2xl text-white/10 group-focus-within:text-indigo-500 transition-colors"></i>
                    </div>
                  </div>
                  <!-- Resumen antes de confirmar -->
                  <div class="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-4 text-center space-y-1">
                    <p class="text-[9px] text-indigo-400 font-black uppercase tracking-widest mb-2">Confirme sus datos</p>
                    <p class="text-white font-bold text-sm">CE: <span class="text-indigo-300 font-mono">{{ extCarnet }}</span></p>
                    <p class="text-white font-bold text-sm">{{ extNombres }} {{ extApellidos }}</p>
                    <p *ngIf="extPais" class="text-white/50 text-xs">🌐 {{ extPais }}</p>
                  </div>
                  <div class="flex gap-3">
                    <button pButton (click)="extPaso = 3" class="flex-1 !p-4 !rounded-2xl !border !border-white/10 !bg-white/5 text-white !text-xs font-bold cursor-pointer"><i class="pi pi-arrow-left mr-2"></i>Atrás</button>
                    <button pButton pRipple (click)="confirmarExtranjero()" [loading]="loadingExtranjero"
                            style="background: #6366f1;"
                            class="flex-1 !p-4 !rounded-2xl !border-none font-black text-white flex justify-center items-center gap-2 transition-all cursor-pointer">
                      ✅ CONFIRMAR E INGRESAR
                    </button>
                  </div>
                </div>

              </ng-container>

           </div>
        </div>
      </div>

      <!-- TECLADO SIMPLE-KEYBOARD -->
      <div class="fixed bottom-0 left-0 right-0 z-[9999] premium-keyboard-container flex flex-col items-center transform transition-transform duration-300 ease-out pt-3 pb-6" 
           [class.light]="themeService.theme() === 'light'"
           [class.dark]="themeService.theme() === 'dark'"
           [ngClass]="showKeyboard && (modoIngreso === 'MANUAL' || modoIngreso === 'EXTRANJERO') && step === 'SEARCH' ? 'translate-y-0' : 'translate-y-full'">
          
          <div class="w-full px-2 sm:px-4 md:px-6 flex flex-col w-full mx-auto">
              <!-- Barra superior / Cerrar -->
              <div class="flex justify-between items-center px-2 mb-3">
                  <span class="text-slate-600 text-[10px] md:text-xs font-bold uppercase tracking-widest">Teclado Virtual</span>
                  <button (click)="showKeyboard = false" class="text-slate-700 hover:text-slate-950 bg-slate-200/80 hover:bg-slate-300/90 px-4 py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 active:scale-95 cursor-pointer shadow-sm border border-slate-400/30 flex items-center gap-1">
                      CERRAR <i class="pi pi-chevron-down text-[10px]"></i>
                  </button>
              </div>
              <div class="simple-keyboard reception-keyboard text-black"></div>
          </div>
      </div>

      <!-- PASO 2: SELECT (INMERSIVO) -->
      <div *ngIf="step === 'SELECT'" class="w-full h-screen flex flex-col animate-premium-entry relative z-10 overflow-hidden">
        
        <!-- HEADER GLASSMORPHISM -->
        <header class="w-full bg-white/5 backdrop-blur-xl border-b border-white/10 px-10 py-8 flex items-center justify-between shadow-2xl sticky top-0 z-50">
            <div class="flex items-center gap-8">
                <!-- Logo de la Empresa (Siempre visible) -->
                <div (click)="cancelar()" class="cursor-pointer max-h-[55px] flex items-center justify-center select-none">
                    <img *ngIf="empresa?.logo" [src]="empresa.logo" alt="Logo" class="max-h-[55px] object-contain" />
                    <img *ngIf="!empresa?.logo && empresa?.logotipo" [src]="empresa.logotipo" alt="Logotipo" class="max-h-[55px] object-contain" />
                    <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-14 h-14 bg-white/10 text-white flex items-center justify-center shadow-xl rounded-2xl border border-white/20 hover:bg-white/20 transition-all">
                        <i class="pi pi-home text-xl"></i>
                    </div>
                </div>

                <div class="flex flex-col">
                    <div class="flex items-center gap-3">
                        <span class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.8)]"></span>
                        <span class="text-[10px] font-black text-emerald-400 uppercase tracking-[0.4em] drop-shadow-sm">{{ navStack.length === 0 ? 'CENTRO DE ATENCIÓN' : parentArea?.nombre }}</span>
                    </div>
                    <h1 class="text-2xl font-black text-slate-800 dark:text-white tracking-tight leading-none mt-2 uppercase drop-shadow-lg">
                        <ng-container *ngIf="navStack.length === 0">
                            Bienvenido, <span class="text-emerald-600 dark:text-emerald-400">{{ ciudadano?.nombreCompleto }}</span>. ¿Dónde te atenderás hoy?
                        </ng-container>
                        <ng-container *ngIf="navStack.length > 0">
                            {{ parentArea?.nombre }} <i class="pi pi-chevron-right text-xs mx-2 opacity-50"></i> OFICINAS DISPONIBLES
                        </ng-container>
                    </h1>
                </div>
            </div>

            <div class="flex items-center gap-4">
                <!-- Botón Volver Premium (Lado Derecho) -->
                <button *ngIf="navStack.length > 0" 
                        (click)="volverNivel()"
                        class="px-6 py-3 bg-emerald-600/20 hover:bg-emerald-500 text-emerald-400 hover:text-white rounded-xl border border-emerald-500/30 font-black text-[10px] tracking-[0.2em] transition-all flex items-center gap-2 cursor-pointer select-none">
                    <i class="pi pi-arrow-left"></i> VOLVER ATRÁS
                </button>

                <!-- Boton Cancelar Glass -->
                <button (click)="cancelar()" 
                        class="bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white px-6 py-3 rounded-xl border border-red-500/30 font-black text-[10px] tracking-[0.2em] transition-all flex items-center gap-2 cursor-pointer select-none">
                    <i class="pi pi-times"></i> CANCELAR PROCESO
                </button>
            </div>
        </header>

        <main class="flex-1 overflow-y-auto p-10 flex flex-col items-center">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-[95vw] w-full">
                <div *ngFor="let area of areasVisualizadas" 
                      class="group bg-white/80 dark:bg-white/5 backdrop-blur-md p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/10 shadow-xl hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.5)] hover:bg-white dark:hover:bg-white/10 hover:border-emerald-500/50 hover:-translate-y-2 transition-all duration-500 cursor-pointer flex flex-col items-center text-center relative overflow-hidden"
                      (click)="handleSeleccionArea(area)">
                    
                    <!-- Brillo de fondo al hover -->
                    <div class="absolute -top-12 -right-12 w-32 h-32 bg-emerald-500/5 group-hover:bg-emerald-500/20 rounded-full blur-3xl transition-all duration-500"></div>

                    <div class="w-16 h-16 bg-slate-100 dark:bg-white/10 rounded-2xl flex items-center justify-center text-emerald-600 dark:text-emerald-400 mb-6 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-2xl border border-slate-200 dark:border-white/5">
                        <i [class]="getAreaIcon(area) + ' text-3xl'"></i>
                    </div>

                    <div class="flex-grow">
                        <h3 class="font-black text-slate-800 dark:text-white text-xl group-hover:text-emerald-600 dark:group-hover:text-emerald-300 transition-colors leading-tight mb-2 uppercase tracking-tighter">{{ area.nombre }}</h3>
                        <p class="text-slate-500 dark:text-slate-400 font-medium text-[10px] uppercase tracking-widest opacity-60 dark:opacity-40 mb-6">Oficina Municipal Especializada</p>
                    </div>
                    
                    <!-- DUAL ACTION ZONE -->
                    <div class="w-full space-y-3 relative z-20">
                        <!-- Botón siempre presente: TICKET DIRECTO -->
                        <button (click)="$event.stopPropagation(); seleccionarArea(area)"
                                style="background: #10b981;"
                                class="w-full py-4 hover:bg-emerald-500 text-white rounded-2xl font-black text-[10px] tracking-[0.2em] uppercase transition-all shadow-xl shadow-emerald-600/20 border-none cursor-pointer flex items-center justify-center gap-3 active:scale-95 group/btn">
                            <i class="pi pi-ticket"></i>
                            TICKET DIRECTO
                        </button>

                        <!-- Solo si tiene hijas: EXPLORAR -->
                        <div *ngIf="area.hijas?.length > 0" 
                             class="w-full py-3 bg-amber-50 dark:bg-white/5 hover:bg-amber-100 dark:hover:bg-white/10 text-amber-700 dark:text-amber-400 rounded-xl font-bold text-[9px] tracking-widest uppercase transition-all border border-amber-200 dark:border-amber-500/20 flex items-center justify-center gap-2">
                             <i class="pi pi-folder-open text-[8px]"></i>
                             EXPLORAR SUB-ÁREAS
                        </div>
                    </div>
                    
                    <div *ngIf="area.hijas?.length > 0" class="mt-4 flex items-center gap-2 text-[8px] font-black text-slate-400 dark:text-white/20 uppercase tracking-[0.4em]">
                        <span class="w-1.5 h-1.5 bg-slate-300 dark:bg-white/20 rounded-full"></span>
                        Nivel Jerárquico Detectado
                    </div>
                </div>
            </div>
        </main>
      </div>

      <!-- PASO 3: TICKET GENERADO COMPACTO (VISTA WEB) -->
      <div *ngIf="step === 'TICKET'" class="w-full flex-1 flex flex-col items-center justify-center p-6 animate-premium-entry relative z-10 noprint">
          <div class="w-full max-w-2xl bg-white rounded-[3rem] shadow-2xl border border-slate-100 overflow-hidden flex flex-col items-center p-12 text-center relative">
              
              <!-- ICONO DE EXITO COMPACTO -->
              <div class="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mb-6 shadow-inner border border-green-100">
                  <i class="pi pi-ticket text-3xl"></i>
              </div>

              <h2 class="text-slate-400 font-bold text-base mb-1 uppercase tracking-widest">Ticket generado</h2>
              
              <!-- CODIGO DE TICKET COMPACTO -->
              <h1 class="text-5xl font-black text-emerald-600 mb-3 tracking-tighter leading-none">{{ ticketGenerado?.codigoTicket }}</h1>
              
              <!-- INFO OFICINA -->
              <p class="text-slate-600 font-black text-lg uppercase tracking-tight mb-1">{{ ticketGenerado?.areaNombre || 'Oficina seleccionada' }}</p>
              <p class="text-slate-400 font-bold text-[10px] mb-8">{{ ticketGenerado?.fechaHora | date:'h:mm:ss a' }}</p>

              <!-- ACCIONES COMPACTAS -->
              <div class="w-full grid grid-cols-2 gap-3 max-w-md">
                  <button pButton icon="pi pi-arrow-left" label="Nuevo ingreso" (click)="cancelar()"
                          class="!bg-emerald-50 !text-emerald-700 !border !border-emerald-200 !p-3 !font-bold !rounded-xl hover:!bg-emerald-100 transition-colors !text-xs noprint"></button>
                  <button pButton icon="pi pi-print" label="Imprimir" (click)="imprimirTicket()"
                          class="!bg-emerald-600 !text-white !border-none !p-3 !font-bold !rounded-xl shadow-lg shadow-emerald-200 hover:!scale-105 transition-all !text-xs noprint"></button>
              </div>

              <!-- DECORATIVO TICKET COMPACTO -->
              <div class="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-50 rounded-full border border-slate-100 shadow-inner"></div>
              <div class="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-slate-50 rounded-full border border-slate-100 shadow-inner"></div>
          </div>
          
          <p class="mt-8 text-slate-400 font-bold italic animate-pulse tracking-wide text-[10px]">Regresando al inicio automáticamente...</p>
      </div>

      <!-- CONTENEDOR DE IMPRESIÓN AISLADO (SOLO VISIBLE AL IMPRIMIR) -->
      <div id="ticket-isolated" *ngIf="ticketGenerado" class="only-print">
          <div class="ticket-header">
              <h2 style="margin: 0; font-size: 14pt; font-weight: 800;">MUNICIPALIDAD</h2>
              <p style="margin: 0; font-size: 9pt; font-weight: 600;">CENTRO DE ATENCIÓN</p>
          </div>
          
          <hr style="border: none; border-top: 1px dashed black; margin: 10mm 0;">
          
          <div class="ticket-body" style="text-align: center;">
              <p style="margin: 0; font-size: 10pt; font-weight: 700;">TICKET DE TURNO</p>
              <h1 style="margin: 5mm 0; font-size: 48pt; font-weight: 900; letter-spacing: -2px;">{{ ticketGenerado.codigoTicket }}</h1>
              <p style="margin: 0; font-size: 12pt; font-weight: 800; text-transform: uppercase;">{{ ticketGenerado.areaNombre }}</p>
              <p style="margin: 5mm 0; font-size: 9pt; font-weight: 500;">{{ ticketGenerado.fechaHora | date:'dd/MM/yyyy h:mm a' }}</p>
          </div>

          <hr style="border: none; border-top: 1px dashed black; margin: 10mm 0;">

          <div class="ticket-footer" style="text-align: center;">
              <p style="margin: 0; font-size: 9pt; font-weight: 700;">POR FAVOR ESPERE SU TURNO</p>
              <p style="margin: 2mm 0; font-size: 8pt; font-weight: 500;">Observe las pantallas de llamado</p>
          </div>
      </div>
  `,
  styles: [`
    :host ::ng-deep .p-toast { z-index: 9999; }
    .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

    /* Estilo por defecto: El ticket aislado está oculto en la web */
    #ticket-isolated {
        display: none;
    }

    /* Estilos base para el ticket que se usarán en la clonación de print-js */
    .printable-ticket {
        width: 80mm;
        margin: 0;
        padding: 5mm;
        background: white;
        color: black;
        font-family: 'Courier New', Courier, monospace;
        text-align: center;
    }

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
export class ReceptionComponent implements OnInit {
  private service = inject(AtencionService);
  private msg = inject(MessageService);
  private router = inject(Router);
  themeService = inject(ThemeService);

  @ViewChild('dniInput') dniInput!: ElementRef;

  step: 'SEARCH' | 'SELECT' | 'TICKET' = 'SEARCH';
  modoIngreso: 'SCANNER' | 'MANUAL' | 'EXTRANJERO' = 'MANUAL';
  dni: string = '';
  arbolAreas: any[] = [];
  areasVisualizadas: any[] = [];
  navStack: any[][] = [];
  parentArea: any = null;

  ciudadano: any = null;
  ticketGenerado: any = null;
  resetTimer: any;
  
  loadingSearch = false;
  loadingTicket = false;
  empresa: any = null;

  showKeyboard = false;
  keyboard!: Keyboard;

  // --- FORMULARIO EXTRANJERO ---
  extPaso: 1 | 2 | 3 | 4 = 1; // 1=Carnet, 2=Nombres, 3=Apellidos, 4=País
  extCarnet: string = '';
  extNombres: string = '';
  extApellidos: string = '';
  extPais: string = '';
  extCampoActivo: 'carnet' | 'nombres' | 'apellidos' | 'pais' = 'carnet';
  loadingExtranjero = false;

  ngOnInit() {
    this.cargarAreas();
    this.service.obtenerEmpresaPublico().subscribe({
      next: (data) => this.empresa = data,
      error: (err) => console.error('Error cargando empresa en recepcion:', err)
    });

    // Inicializar el teclado virtual
    setTimeout(() => {
        this.keyboard = new Keyboard('.reception-keyboard', {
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
      if (this.modoIngreso === 'EXTRANJERO') {
          this.onChangeKeyboardExt(input);
          return;
      }
      if (input.length <= 8) {
          this.dni = input;
          this.onDniChange();
      }
  }

  onChangeKeyboardExt(input: string) {
      switch (this.extCampoActivo) {
          case 'carnet':
              this.extCarnet = input.toUpperCase().substring(0, 12);
              this.onExtCarnetChange();
              break;
          case 'nombres':
              this.extNombres = input.toUpperCase();
              break;
          case 'apellidos':
              this.extApellidos = input.toUpperCase();
              break;
          case 'pais':
              this.extPais = input.toUpperCase();
              break;
      }
  }

  syncKeyboardExt() {
      if (!this.keyboard) return;
      switch (this.extCampoActivo) {
          case 'carnet':    this.keyboard.setInput(this.extCarnet); break;
          case 'nombres':   this.keyboard.setInput(this.extNombres); break;
          case 'apellidos': this.keyboard.setInput(this.extApellidos); break;
          case 'pais':      this.keyboard.setInput(this.extPais); break;
      }
  }

  activarCampoExtranjero(campo: 'carnet' | 'nombres' | 'apellidos' | 'pais') {
      this.extCampoActivo = campo;
      this.showKeyboard = true;
      if (this.keyboard) {
          // Carnet siempre numérico, el resto alfanumérico
          if (campo === 'carnet') {
              this.keyboard.setOptions({ layoutName: 'numbers' });
              this.keyboard.setInput(this.extCarnet);
          } else {
              this.keyboard.setOptions({ layoutName: 'default' });
              const valor = campo === 'nombres' ? this.extNombres : campo === 'apellidos' ? this.extApellidos : this.extPais;
              this.keyboard.setInput(valor);
          }
      }
  }

  onExtCarnetChange() {
      this.extCarnet = this.extCarnet.toUpperCase();
      if (this.keyboard) this.keyboard.setInput(this.extCarnet);
  }

  extSiguientePaso() {
      if (this.extPaso < 4) {
          this.extPaso = (this.extPaso + 1) as 1|2|3|4;
          const siguienteCampo = ['carnet','nombres','apellidos','pais'][this.extPaso - 1] as 'carnet'|'nombres'|'apellidos'|'pais';
          setTimeout(() => this.activarCampoExtranjero(siguienteCampo), 50);
      }
  }

  confirmarExtranjero() {
      if (!this.extCarnet || this.extCarnet.length < 9) return;
      if (!this.extNombres.trim() || !this.extApellidos.trim()) return;
      this.loadingExtranjero = true;
      this.showKeyboard = false;
      this.service.registrarExtranjero({
          nroCarnet: this.extCarnet,
          nombres: this.extNombres.trim(),
          apellidos: this.extApellidos.trim(),
          pais: this.extPais.trim() || undefined
      }).subscribe({
          next: (res: any) => {
              this.ciudadano = res.data;
              this.loadingExtranjero = false;
              this.step = 'SELECT';
              this.areasVisualizadas = [...this.arbolAreas];
              this.navStack = [];
              this.parentArea = null;
          },
          error: (err: any) => {
              this.loadingExtranjero = false;
              this.msg.add({ severity: 'error', summary: 'Error', detail: 'No se pudo registrar al extranjero. Intente nuevamente.' });
          }
      });
  }

  onKeyPress(button: string) {
      if (button === "{shift}") this.handleShift();
      if (button === "{numbers}") this.keyboard.setOptions({ layoutName: "numbers" });
      if (button === "{abc}") this.keyboard.setOptions({ layoutName: "default" });
      if (button === "{hide}") this.showKeyboard = false;
      if (button === "{enter}") {
          if (this.modoIngreso === 'EXTRANJERO') {
              this.showKeyboard = false;
              this.extSiguientePaso();
          } else {
              this.showKeyboard = false;
              this.buscarCiudadano();
          }
      }
  }

  handleShift() {
      let currentLayout = this.keyboard.options.layoutName;
      let shiftToggle = currentLayout === "default" ? "shift" : "default";
      this.keyboard.setOptions({ layoutName: shiftToggle });
  }

  cargarAreas() {
    this.service.obtenerArbolAreas().subscribe({
      next: (data) => {
        this.arbolAreas = data;
        this.areasVisualizadas = [...this.arbolAreas];
      },
      error: () => this.msg.add({severity:'error', summary:'Error', detail:'No se pudieron cargar las áreas'})
    });
  }

  getAreaIcon(area: any): string {
    const name = (area.nombre || '').toLowerCase();
    if (area.hijas && area.hijas.length > 0) return 'pi pi-folder-open';
    if (name.includes('tecnologías') || name.includes('ti') || name.includes('sistemas')) return 'pi pi-server';
    if (name.includes('gerencia')) return 'pi pi-briefcase';
    if (name.includes('secretaría')) return 'pi pi-file';
    if (name.includes('soporte')) return 'pi pi-cog';
    if (name.includes('rentas') || name.includes('caja')) return 'pi pi-money-bill';
    return 'pi pi-building';
  }

  setModo(modo: 'SCANNER' | 'MANUAL' | 'EXTRANJERO') {
    this.modoIngreso = modo;
    if (modo === 'SCANNER') {
        this.showKeyboard = false;
        setTimeout(() => {
            this.dniInput?.nativeElement?.focus();
        }, 100);
    } else if (modo === 'MANUAL') {
        this.showKeyboard = true;
        if (this.keyboard) this.keyboard.setOptions({ layoutName: 'numbers' });
    } else if (modo === 'EXTRANJERO') {
        // Reiniciar formulario extranjero
        this.extPaso = 1;
        this.extCarnet = '';
        this.extNombres = '';
        this.extApellidos = '';
        this.extPais = '';
        this.extCampoActivo = 'carnet';
        this.showKeyboard = true;
        if (this.keyboard) {
            this.keyboard.setOptions({ layoutName: 'numbers' });
            this.keyboard.clearInput();
        }
    }
  }

  onDniChange() {
    if (this.dni) {
        this.dni = this.dni.replace(/\D/g, ''); // Solo permitir números
    }
    if (this.keyboard) this.keyboard.setInput(this.dni);
    
    // Auto-búsqueda apenas completa los 8 dígitos
    if (this.dni?.length === 8 && !this.loadingSearch) {
        this.showKeyboard = false;
        this.buscarCiudadano();
    }
  }

  buscarCiudadano() {
    if (this.dni.length < 8) return;
    this.loadingSearch = true;
    this.service.buscarCiudadanoDni(this.dni).subscribe({
      next: (res: any) => {
        this.ciudadano = res.data;
        this.loadingSearch = false;
        this.step = 'SELECT';
        this.areasVisualizadas = [...this.arbolAreas];
        this.navStack = [];
        this.parentArea = null;
      },
      error: (err) => {
        this.loadingSearch = false;
        if (err.status === 404) {
            this.msg.add({
                severity: 'warn', 
                summary: 'DNI No Encontrado', 
                detail: `El ciudadano con el DNI ${this.dni} no existe en RENIEC ni localmente. Verifique el número y vuelva a intentarlo.`
            });
            this.dni = ''; // Limpiar automáticamente la caja para un nuevo intento
        } else {
            this.msg.add({severity: 'error', summary: 'Error del Servidor', detail: 'Problema al consultar la información. Intente nuevamente.'});
        }
      }
    });
  }

  handleSeleccionArea(area: any) {
    if (area.hijas && area.hijas.length > 0) {
      this.navStack.push([...this.areasVisualizadas]);
      this.areasVisualizadas = area.hijas;
      this.parentArea = area;
    } else {
      this.seleccionarArea(area);
    }
  }

  volverNivel() {
    if (this.navStack.length > 0) {
      this.areasVisualizadas = this.navStack.pop() || [];
      this.parentArea = this.navStack.length === 0 ? null : { nombre: 'Nivel Anterior' };
    }
  }

  seleccionarArea(area: any) {
    this.loadingTicket = true;
    this.service.generarTurno(this.dni, area.idArea).subscribe({
      next: (res: any) => {
        this.loadingTicket = false;
        this.ticketGenerado = {
          codigoTicket: res.data.codigoTicket,
          areaNombre: area.nombre,
          fechaHora: new Date()
        };
        this.step = 'TICKET';
        
        // Auto-print option could be enabled here if needed
        // this.imprimirTicket();
        
        if (this.resetTimer) clearTimeout(this.resetTimer);
        this.resetTimer = setTimeout(() => this.cancelar(), 15000);
      },
      error: () => {
        this.loadingTicket = false;
        this.msg.add({severity:'error', summary:'Error', detail:'No se pudo generar el ticket'});
      }
    });
  }

  imprimirTicket() {
    if (!this.ticketGenerado) return;

    // 1. Crear documento PDF con medida EXACTA de t\u00f3tem (80mm x 150mm)
    const doc = new jsPDF({
      orientation: 'p',
      unit: 'mm',
      format: [80, 150]
    });

    const centerX = 40; // Mitad de 80mm
    let currentY = 15;

    // 2. Dibujar Encabezado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("MUNICIPALIDAD", centerX, currentY, { align: 'center' });
    currentY += 6;
    doc.setFontSize(9);
    doc.text("CENTRO DE ATENCION", centerX, currentY, { align: 'center' });
    
    currentY += 8;
    doc.line(10, currentY, 70, currentY);
    
    currentY += 12;
    doc.setFontSize(10);
    doc.text("TICKET DE TURNO", centerX, currentY, { align: 'center' });
    
    // 3. C\u00f3digo de Ticket (Gigante)
    currentY += 20;
    doc.setFontSize(44);
    doc.text(this.ticketGenerado.codigoTicket, centerX, currentY, { align: 'center' });
    
    // 4. Area y Fecha
    currentY += 12;
    doc.setFontSize(12);
    doc.text(this.ticketGenerado.areaNombre.toUpperCase(), centerX, currentY, { align: 'center' });
    
    currentY += 6;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    const fechaStr = new Date().toLocaleString();
    doc.text(fechaStr, centerX, currentY, { align: 'center' });

    currentY += 10;
    doc.line(10, currentY, 70, currentY);

    // 5. Pie de p\u00e1gina
    currentY += 10;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("POR FAVOR ESPERE SU TURNO", centerX, currentY, { align: 'center' });
    currentY += 5;
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.text("Observe las pantallas de llamado", centerX, currentY, { align: 'center' });

    // 6. Convertir a Blob y enviar a print-js (Aislamiento Total)
    const pdfOutput = doc.output('bloburi');
    printJS(pdfOutput.toString());
  }

  cancelar() {
    if (this.resetTimer) clearTimeout(this.resetTimer);
    this.step = 'SEARCH';
    this.dni = '';
    this.ciudadano = null;
    this.ticketGenerado = null;
    this.navStack = [];
    this.areasVisualizadas = [...this.arbolAreas];
    this.parentArea = null;
    this.showKeyboard = false;
    // Resetear formulario extranjero
    this.modoIngreso = 'MANUAL';
    this.extPaso = 1;
    this.extCarnet = '';
    this.extNombres = '';
    this.extApellidos = '';
    this.extPais = '';
    if (this.keyboard) {
      this.keyboard.clearInput();
      this.keyboard.setOptions({ layoutName: 'numbers' });
    }
  }

  irAHome() {
    this.router.navigate(['/home']);
  }
}
