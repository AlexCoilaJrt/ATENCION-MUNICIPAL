import { Component, OnInit, OnDestroy, inject, ViewChild, ElementRef, ChangeDetectorRef, AfterViewChecked, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpEventType } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AtencionService } from '../../core/services/atencion.service';
import { AuthService } from '../../core/services/auth.service';
import { interval, Subscription, Observable, map, of } from 'rxjs';

// PrimeNG
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { MessageService, ConfirmationService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { SkeletonModule } from 'primeng/skeleton';
import { InputNumberModule } from 'primeng/inputnumber';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressBarModule } from 'primeng/progressbar';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TableModule } from 'primeng/table';
import { InputMaskModule } from 'primeng/inputmask';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    RouterModule,
    ButtonModule, 
    TagModule, 
    ToastModule,
    DialogModule,
    InputTextModule,
    TextareaModule,
    SelectModule,
    MultiSelectModule,
    SkeletonModule,
    InputNumberModule,
    TooltipModule,
    ProgressBarModule,
    ConfirmDialogModule,
    TableModule,
    InputMaskModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <div class="min-h-screen relative flex flex-col font-sans overflow-x-hidden">
      
      <!-- BACKGROUND INMERSIVO -->
      <div class="fixed inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&q=80&w=2000" 
               alt="Background" 
               class="w-full h-full object-cover scale-105" />
          <div class="absolute inset-0 bg-slate-950/60 backdrop-blur-[10px]"></div>
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/20"></div>
      </div>

      <p-toast position="bottom-right"></p-toast>
      <p-confirmDialog [style]="{width: '450px'}"></p-confirmDialog>
      
       <!-- HEADER FLOTANTE GLASS -->
       <header class="fixed top-4 left-4 right-4 h-20 bg-white/5 backdrop-blur-2xl px-8 flex justify-between items-center border border-white/10 rounded-[2rem] shadow-2xl z-50 animate-premium-entry mt-2">
        <div class="flex items-center gap-6">
            <div *ngIf="empresa?.logo" class="bg-white/40 backdrop-blur-md p-1.5 rounded-2xl shadow-2xl border border-white/20 flex items-center justify-center">
                <img [src]="empresa.logo" alt="Logo" class="max-h-[40px] w-auto object-contain" />
            </div>
            <div *ngIf="!empresa?.logo && empresa?.logotipo" class="bg-white/40 backdrop-blur-md p-1.5 rounded-2xl shadow-2xl border border-white/20 flex items-center justify-center">
                <img [src]="empresa.logotipo" alt="Logotipo" class="max-h-[40px] w-auto object-contain" />
            </div>
            <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <i class="pi pi-building text-2xl text-white"></i>
            </div>
            <div class="flex flex-col">
                <h1 class="text-xl font-black text-white tracking-tighter leading-none mb-1">
                    {{ empresa?.razonSocial || 'Centro de Mando Municipal' }}
                </h1>
                <div *ngIf="user" class="flex items-center gap-3 text-white/40 text-[9px] font-black uppercase tracking-[0.2em]">
                    <span class="text-emerald-400 font-black">{{ user.rol }}</span>
                    <span class="w-1 h-1 bg-white/20 rounded-full"></span>
                    <span>{{ user.email }}</span>
                    <span *ngIf="user.areaId" class="text-white/60">| {{ areaNombre || '...' }}</span>
                </div>
            </div>
        </div>

        <div class="flex items-center gap-4">
            <button (click)="abrirReporteAtenciones()"
                    pTooltip="Reporte de Mis Atenciones Hoy"
                    tooltipPosition="bottom"
                    class="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-emerald-400 hover:bg-white/5 transition-all bg-transparent border-none outline-none cursor-pointer">
                <i class="pi pi-file-edit text-lg"></i>
            </button>
            <button class="w-10 h-10 rounded-full flex items-center justify-center text-white/40 hover:text-emerald-400 hover:bg-white/5 transition-all bg-transparent border-none outline-none cursor-pointer">
                <i class="pi pi-volume-up text-lg"></i>
            </button>
            <button *ngIf="misPantallasAsignadas.length > 0" (click)="irATv()" 
                    class="flex items-center gap-3 px-5 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/20 transition-all cursor-pointer group">
                <i class="pi pi-desktop group-hover:scale-110 transition-transform"></i>
                <span class="font-black text-[10px] uppercase tracking-[0.2em]">Ver TV</span>
            </button>
            <div class="h-8 w-px bg-white/10 mx-2"></div>
            <button (click)="logout()" 
                    class="flex items-center gap-3 px-5 py-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-2xl border border-red-500/20 transition-all cursor-pointer group">
                <i class="pi pi-sign-out group-hover:rotate-12 transition-transform"></i>
                <span class="font-black text-[10px] uppercase tracking-[0.2em]">Cerrar Sesión</span>
            </button>
        </div>
      </header>

      <!-- CONTENIDO PRINCIPAL CON ESPACIADO PARA HEADER FIJO -->
      <main class="relative z-20 flex-grow p-6 sm:p-10 max-w-[1600px] mx-auto w-full animate-premium-entry"
            [style.paddingTop]="'140px'">
        
        <div *ngIf="user; else loadingTpl" class="space-y-10">
            
            <!-- CASO 1: ÁREA PENDIENTE -->
            @if (user.rol === 'FUNCIONARIO' && (!user.areaId || user.areaId == 0 || user.areaId == 'null')) {
                <div class="flex-grow min-h-[60vh] flex flex-col items-center justify-center text-center p-10 bg-slate-900/40 backdrop-blur-3xl rounded-[4rem] border border-white/5 shadow-2xl">
                    <div class="w-24 h-24 rounded-3xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 mb-10 border border-cyan-500/20 shadow-glow">
                        <i class="pi pi-shield-check text-5xl"></i>
                    </div>
                    <h2 class="text-5xl font-black text-white mb-4 tracking-tighter uppercase">Acceso Restringido</h2>
                    <p class="text-cyan-400 font-black mb-10 uppercase tracking-[0.3em] text-xs underline decoration-cyan-500/30 underline-offset-8">Validación de Identidad Municipal</p>
                    <p class="text-white/60 font-medium text-xl max-w-lg mx-auto leading-relaxed">
                        Tu cuenta está activa, pero aún no has sido asignado a una <span class="text-white font-black underline decoration-cyan-500">Oficina Técnica</span>. 
                        Por favor, espere a que el Administrador de Sistemas complete su vinculación.
                    </p>
                    <div class="mt-16 py-4 px-8 bg-black/20 rounded-full border border-white/5 flex items-center gap-4">
                        <div class="w-2 h-2 rounded-full bg-cyan-500 animate-pulse shadow-glow shadow-cyan-400"></div>
                        <span class="text-[10px] font-black text-white/40 uppercase tracking-[0.4em]">Sincronizando con Servidor Central</span>
                    </div>
                </div>
            }

            <!-- CASO 2: PANEL DE SUPER ADMINISTRADOR -->
            @if (user.rol === 'SUPER_ADMIN') {
                <div class="space-y-10">
                    <!-- HERO COMMAND CENTER -->
                    <div class="relative bg-white dark:bg-slate-900/40 backdrop-blur-3xl p-6 md:p-8 rounded-[2rem] border border-slate-200 dark:border-white/10 overflow-hidden shadow-xl">
                        <div class="absolute -right-20 -top-20 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px]"></div>
                        <div class="absolute -left-20 -bottom-20 w-80 h-80 bg-purple-600/10 rounded-full blur-[100px]"></div>
                        
                        <div class="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10 text-center lg:text-left">
                            <div class="flex-grow">
                                <div class="flex items-center justify-center lg:justify-start gap-4 mb-4">
                                    <span class="px-4 py-1.5 bg-emerald-100 dark:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 text-[9px] font-black uppercase tracking-[0.3em] rounded-full border border-emerald-300 dark:border-emerald-500/30">Master Terminal</span>
                                    <span class="flex items-center gap-2 text-[9px] font-black text-slate-500 dark:text-white/30 uppercase tracking-[0.2em]">
                                        <span class="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-glow shadow-green-400"></span>
                                        Sistemas Operativos
                                    </span>
                                </div>
                                <h2 class="text-3xl md:text-4xl font-black text-slate-800 dark:text-white tracking-tighter mb-3 leading-none uppercase italic border-l-4 border-emerald-500 pl-4 md:pl-6">
                                    BIENVENIDO, {{ (user.nombreCompleto?.split(' ')[0] || user.nombre?.split(' ')[0] || user.email?.split('@')[0] || 'JEFE') | uppercase }}.
                                </h2>
                                <p class="text-slate-500 dark:text-white/40 text-xs font-medium tracking-[0.05em] leading-relaxed max-w-xl mx-auto lg:mx-0">
                                    Panel de administración global para el <span class="text-slate-800 dark:text-white font-black">Sistema de Atención Ciudadana</span>. Controle jerarquías, personal y terminales de salida TV.
                                </p>
                            </div>
                            
                            <!-- Removed header buttons as per user request -->
                        </div>
                    </div>

                    <!-- MÓDULOS DE CONTROL (CARRUSEL HORIZONTAL) -->
                    <div class="relative group/carousel w-full flex items-center z-30 mb-8">
                        <!-- Flecha Izquierda -->
                        <button (click)="scrollModulos(-1)" class="absolute left-0 z-40 w-12 h-12 bg-emerald-600 border border-emerald-500 rounded-full flex items-center justify-center text-white hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-emerald-600/30 cursor-pointer -translate-x-4">
                            <i class="pi pi-chevron-left text-xl"></i>
                        </button>

                        <!-- Contenedor Scrollable -->
                        <div #modulosContainer class="w-full flex gap-6 overflow-x-auto scroll-smooth scrollbar-none py-4 relative z-30 select-none">
                            <!-- CARTA: CREAR GERENCIA -->
                            <div (click)="abrirModalNuevaArea()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-emerald-600/0 to-emerald-600/0 group-hover:from-emerald-50 dark:group-hover:from-emerald-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-building text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Fundar<br>Gerencia</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Añadir nuevas unidades técnicas</p>
                                </div>
                            </div>

                            <!-- CARTA: ACTIVAR PERSONAL -->
                            <div (click)="abrirModalPersonal()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-emerald-600/0 to-emerald-600/0 group-hover:from-emerald-50 dark:group-hover:from-emerald-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-user-plus text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Activar<br>Personal</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Asignar áreas a nuevos funcionarios</p>
                                </div>
                            </div>

                            <!-- CARTA: GESTIÓN DE PERSONAL -->
                            <div (click)="abrirModalGestionUsuarios()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-amber-400 dark:hover:border-amber-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-amber-600/0 to-amber-600/0 group-hover:from-amber-50 dark:group-hover:from-amber-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-users text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Gestión y<br>Administración</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Modificar roles, bajas y accesos</p>
                                </div>
                            </div>

                            <!-- CARTA: MONITORES TV -->
                            <div (click)="showModalGestorTvs = true" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-blue-400 dark:hover:border-blue-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-blue-600/0 to-blue-600/0 group-hover:from-blue-50 dark:group-hover:from-blue-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-desktop text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Control<br>Monitores (TV)</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Configurar pantallas de salida</p>
                                </div>
                            </div>

                            <!-- CARTA: MÉTRICAS GLOBALES -->
                            <div (click)="abrirModalStatsGlobal()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-purple-400 dark:hover:border-purple-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-purple-600/0 to-purple-600/0 group-hover:from-purple-50 dark:group-hover:from-purple-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-chart-bar text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Métricas<br>Globales</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Productividad y Tiempos en vivo</p>
                                </div>
                            </div>

                            <!-- CARTA: GESTIÓN DE TICKETS -->
                            <div (click)="abrirModalGestionTickets()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-red-400 dark:hover:border-red-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-red-600/0 to-red-600/0 group-hover:from-red-50 dark:group-hover:from-red-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-ticket text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Auditoría de<br>Tickets</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Monitor maestro de turnos activos</p>
                                </div>
                            </div>

                            <!-- CARTA: CAMPAÑAS MULTIMEDIA (SOLICITADO) -->
                            <div (click)="abrirModalCampanas()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-pink-400 dark:hover:border-pink-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-pink-600/0 to-pink-600/0 group-hover:from-pink-50 dark:group-hover:from-pink-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-pink-600 dark:group-hover:text-pink-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-video text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Campañas<br>Multimedia</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">Publicidad y propaganda en TVs</p>
                                </div>
                            </div>

                            <!-- CARTA: CONFIGURACIÓN DE EMPRESA -->
                            <div (click)="abrirModalEmpresa()" class="shrink-0 w-[265px] group relative bg-white dark:bg-slate-900/40 backdrop-blur-md p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 hover:border-emerald-400 dark:hover:border-emerald-500/50 transition-all cursor-pointer overflow-hidden active:scale-95 shadow-xl">
                                <div class="absolute inset-0 bg-gradient-to-br from-emerald-600/0 to-emerald-600/0 group-hover:from-emerald-50 dark:group-hover:from-emerald-600/5 group-hover:to-transparent"></div>
                                <div class="relative z-10">
                                    <div class="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center text-slate-500 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 mb-6 shadow-lg">
                                        <i class="pi pi-building text-2xl"></i>
                                    </div>
                                    <h4 class="font-black text-slate-800 dark:text-white text-base mb-2 tracking-tighter uppercase leading-none">Configuración<br>Empresa</h4>
                                    <p class="text-slate-400 dark:text-white/20 text-[9px] font-black uppercase tracking-widest">RUC, Razón Social, Logo y Logotipo</p>
                                </div>
                            </div>
                        </div>

                        <!-- Flecha Derecha -->
                        <button (click)="scrollModulos(1)" class="absolute right-0 z-40 w-12 h-12 bg-emerald-600 border border-emerald-500 rounded-full flex items-center justify-center text-white hover:bg-emerald-500 hover:scale-110 active:scale-95 transition-all shadow-xl shadow-emerald-600/30 cursor-pointer translate-x-4">
                            <i class="pi pi-chevron-right text-xl"></i>
                        </button>
                    </div>


                    <!-- ARQUITECTURA MUNICIPAL (ARBOL) -->
                    <div class="bg-white dark:bg-slate-900/40 backdrop-blur-3xl p-12 rounded-[4rem] border border-slate-200 dark:border-white/5 shadow-2xl">
                        <div class="flex items-center justify-between mb-16 px-4">
                            <div>
                                <h3 class="text-4xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Estructura Orgánica</h3>
                                <p class="text-emerald-600 dark:text-emerald-400/60 text-[10px] font-black uppercase tracking-[0.4em] mt-2">Visor Jerárquico de Gerencias</p>
                            </div>
                            <div class="flex items-center gap-3">
                                <div class="flex items-center gap-3 bg-emerald-50 dark:bg-white/5 px-4 py-3 rounded-2xl border border-emerald-200 dark:border-white/10">
                                    <i class="pi pi-sitemap text-emerald-600 dark:text-emerald-400 text-lg"></i>
                                    <span class="text-xs font-black text-slate-700 dark:text-white uppercase tracking-widest">
                                        {{ arbolAreas.length }} Divisiones
                                    </span>
                                </div>
                            </div>
                        </div>
                        
                        <!-- BARRA DE FILTROS -->
                        <div class="flex flex-col gap-3 mb-8">
                            <!-- Filtros de estado -->
                            <div class="flex items-center gap-2 flex-wrap">
                                <button (click)="filtroEstadoEstructura = 'TODOS'; paginaActualEstructura = 0"
                                        [class.ring-2]="filtroEstadoEstructura === 'TODOS'"
                                        class="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 border active:scale-95"
                                        [ngClass]="filtroEstadoEstructura === 'TODOS'
                                            ? 'bg-slate-700 text-white border-slate-500 ring-slate-400 shadow-lg'
                                            : 'bg-white dark:bg-white/5 text-slate-500 dark:text-white/40 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'">
                                    <i class="pi pi-th-large text-xs"></i> Todas
                                    <span class="px-1.5 py-0.5 rounded-md text-[9px] font-black"
                                          [ngClass]="filtroEstadoEstructura === 'TODOS' ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'">
                                        {{ arbolAreas.length }}
                                    </span>
                                </button>
                                <button (click)="filtroEstadoEstructura = 'A'; paginaActualEstructura = 0"
                                        [class.ring-2]="filtroEstadoEstructura === 'A'"
                                        class="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 border active:scale-95"
                                        [ngClass]="filtroEstadoEstructura === 'A'
                                            ? 'bg-emerald-600 text-white border-emerald-500 ring-emerald-400 shadow-lg shadow-emerald-500/20'
                                            : 'bg-white dark:bg-white/5 text-slate-500 dark:text-white/40 border-slate-200 dark:border-white/10 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300'">
                                    <span class="w-2 h-2 rounded-full bg-emerald-400"
                                          [ngClass]="filtroEstadoEstructura === 'A' ? 'bg-white' : 'bg-emerald-400'"></span>
                                    Activas
                                    <span class="px-1.5 py-0.5 rounded-md text-[9px] font-black"
                                          [ngClass]="filtroEstadoEstructura === 'A' ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'">
                                        {{ (arbolAreas | slice:0:999).length > 0 ? (arbolAreas).filter(a => a.estado === 'A').length : 0 }}
                                    </span>
                                </button>
                                <button (click)="filtroEstadoEstructura = 'I'; paginaActualEstructura = 0"
                                        [class.ring-2]="filtroEstadoEstructura === 'I'"
                                        class="px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center gap-2 border active:scale-95"
                                        [ngClass]="filtroEstadoEstructura === 'I'
                                            ? 'bg-red-600 text-white border-red-500 ring-red-400 shadow-lg shadow-red-500/20'
                                            : 'bg-white dark:bg-white/5 text-slate-500 dark:text-white/40 border-slate-200 dark:border-white/10 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300'">
                                    <span class="w-2 h-2 rounded-full"
                                          [ngClass]="filtroEstadoEstructura === 'I' ? 'bg-white' : 'bg-red-400'"></span>
                                    Inactivas
                                    <span class="px-1.5 py-0.5 rounded-md text-[9px] font-black"
                                          [ngClass]="filtroEstadoEstructura === 'I' ? 'bg-white/20' : 'bg-slate-100 dark:bg-white/10'">
                                        {{ (arbolAreas | slice:0:999).length > 0 ? (arbolAreas).filter(a => a.estado === 'I').length : 0 }}
                                    </span>
                                </button>
                            </div>
                            <!-- Búsqueda por nombre + Reset -->
                            <div class="flex flex-col md:flex-row items-center gap-3 bg-slate-50 dark:bg-white/[0.03] p-3 rounded-2xl border border-slate-200 dark:border-white/5">
                                <div class="flex-1 relative w-full">
                                    <i class="pi pi-search absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 text-sm z-10 pointer-events-none"></i>
                                    <input type="text" [(ngModel)]="filtroNombreEstructura" (ngModelChange)="paginaActualEstructura = 0"
                                           placeholder="Buscar gerencia o sub-área..."
                                           style="padding-left: 2.25rem !important;"
                                           class="w-full pr-4 py-3 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 placeholder-slate-400 dark:placeholder-white/30 focus:border-emerald-500 dark:focus:border-emerald-500/40 focus:outline-none transition-all" />
                                </div>
                                <button (click)="filtroNombreEstructura = ''; filtroEstadoEstructura = 'TODOS'; paginaActualEstructura = 0;"
                                        class="w-full md:w-auto px-6 py-3 bg-emerald-100 dark:bg-emerald-600/10 hover:bg-emerald-200 dark:hover:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 rounded-xl text-[11px] font-black uppercase tracking-wider border border-emerald-300 dark:border-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                                    <i class="pi pi-refresh"></i> Reset
                                </button>
                            </div>
                        </div>

                        <!-- GRID DE ÁREAS (NIVELES RAÍZ Y HIJAS) -->
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div *ngFor="let padre of arbolAreasPaginadas" class="space-y-6">
                                <!-- NODO PADRE -->
                                <div class="group/node relative p-6 bg-emerald-50 dark:bg-white/5 rounded-[2rem] border border-emerald-200 dark:border-white/10 flex items-center justify-between transition-all hover:bg-emerald-100 dark:hover:bg-white/10 hover:border-emerald-400 dark:hover:border-emerald-500/30 shadow-lg">
                                    <div class="flex items-center gap-4">
                                        <div class="w-12 h-12 rounded-xl bg-emerald-200 dark:bg-emerald-600/20 flex items-center justify-center text-emerald-700 dark:text-emerald-400 group-hover/node:scale-110 transition-transform border border-emerald-300 dark:border-transparent">
                                            <i class="pi pi-building text-xl"></i>
                                        </div>
                                        <div>
                                            <p class="font-black text-slate-800 dark:text-white text-base tracking-tighter leading-none mb-1 uppercase">{{ padre.nombre }}</p>
                                            <p class="text-[9px] font-black uppercase tracking-[0.3em] text-slate-400 dark:text-white/20">Gerencia Principal</p>
                                        </div>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        <button (click)="abrirModalNuevaArea(padre)" class="w-9 h-9 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-white/10 hover:border-emerald-300 transition-all cursor-pointer flex items-center justify-center shadow-sm"><i class="pi pi-plus text-xs"></i></button>
                                        <button (click)="abrirModalEditarArea(padre)" class="w-9 h-9 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-500 dark:text-white/40 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-white/10 hover:border-amber-300 transition-all cursor-pointer flex items-center justify-center shadow-sm"><i class="pi pi-pencil text-xs"></i></button>
                                        <button (click)="toggleEstadoArea(padre)" class="w-9 h-9 rounded-lg bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 transition-all cursor-pointer flex items-center justify-center shadow-sm" [class.text-red-500]="padre.estado === 'A'" [class.text-green-600]="padre.estado === 'I'"><i [class]="padre.estado === 'A' ? 'pi pi-eye-slash' : 'pi pi-eye'" class="text-xs"></i></button>
                                    </div>
                                </div>
                                
                                <!-- HIJOS (SUB-ÁREAS RECURSIVAS) -->
                                <div class="ml-12 border-l-2 border-slate-200 dark:border-white/5 pl-6 space-y-3 relative">
                                    <ng-container *ngTemplateOutlet="recursiveAreaTree; context:{ $implicit: padre.hijas }"></ng-container>
                                    @if (!padre.hijas?.length) {
                                        <div class="py-2 text-slate-300 dark:text-white/10 text-[8px] font-black uppercase tracking-[0.4em] italic flex items-center gap-2">
                                            <span class="w-3 h-px bg-slate-300 dark:bg-white/10"></span> Terminal de Nodo (Sin Hijos)
                                        </div>
                                    }
                                </div>
                            </div>
                        </div>

                        <!-- TEMPLATE RECURSIVO DEL ÁRBOL DE ÁREAS -->
                        <ng-template #recursiveAreaTree let-hijas>
                            <div *ngFor="let hija of hijas" class="space-y-3">
                                <!-- NODO DE LA SUB-ÁREA / SUB-SUB-ÁREA -->
                                <div class="group/hija p-4 bg-slate-50 dark:bg-white/2 rounded-[1.5rem] border border-slate-200 dark:border-white/5 flex items-center justify-between hover:bg-emerald-50 dark:hover:bg-white/5 hover:border-emerald-300 dark:hover:border-emerald-500/20 transition-all">
                                    <div class="flex items-center gap-3">
                                        <div class="w-2 h-2 rounded-full" [class.bg-green-500]="hija.estado === 'A'" [class.bg-red-400]="hija.estado === 'I'" [class.shadow-glow]="hija.estado === 'A'"></div>
                                        <span class="font-bold text-slate-700 dark:text-white/80 text-xs tracking-tight uppercase" [class.opacity-30]="hija.estado === 'I'">{{ hija.nombre }}</span>
                                    </div>
                                    <div class="flex items-center gap-2 opacity-0 group-hover/hija:opacity-100 transition-all">
                                        <span class="px-2 py-0.5 bg-slate-100 dark:bg-white/5 text-slate-500 dark:text-white/30 text-[8px] font-black rounded-lg border border-slate-200 dark:border-white/5">{{ hija.numArea }}</span>
                                        <button (click)="abrirModalNuevaArea(hija)" class="w-7 h-7 rounded-lg bg-white dark:bg-black/40 border border-slate-200 text-slate-500 dark:text-white/30 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 transition-all cursor-pointer flex items-center justify-center"><i class="pi pi-plus text-xs"></i></button>
                                        <button (click)="abrirModalEditarArea(hija)" class="w-7 h-7 rounded-lg bg-white dark:bg-black/40 border border-slate-200 text-slate-500 dark:text-white/30 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 transition-all cursor-pointer flex items-center justify-center"><i class="pi pi-pencil text-xs"></i></button>
                                        <button (click)="toggleEstadoArea(hija)" class="w-7 h-7 rounded-lg bg-white dark:bg-black/40 border border-slate-200 text-slate-500 dark:text-white/30 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 transition-all cursor-pointer flex items-center justify-center"><i [class]="hija.estado === 'A' ? 'pi pi-eye-slash' : 'pi pi-eye'" class="text-xs"></i></button>
                                    </div>
                                </div>

                                <!-- RECURSIÓN SI TIENE HIJOS -->
                                @if (hija.hijas && hija.hijas.length > 0) {
                                    <div class="ml-8 border-l-2 border-slate-200 dark:border-white/5 pl-4 space-y-3 relative">
                                        <ng-container *ngTemplateOutlet="recursiveAreaTree; context:{ $implicit: hija.hijas }"></ng-container>
                                    </div>
                                }
                            </div>
                        </ng-template>

                        <!-- PAGINACIÓN PREMIUM -->
                        <div class="flex justify-between items-center p-4 bg-slate-50 dark:bg-white/[0.03] rounded-2xl border border-slate-200 dark:border-white/5">
                            <button (click)="cambiarPaginaAreas(-1)" [disabled]="paginaActualEstructura === 0"
                                    class="px-4 py-2 text-[10px] bg-white dark:bg-white/5 text-slate-600 dark:text-white/50 border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 rounded-xl transition-all font-black uppercase tracking-widest cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shadow-sm">
                                <i class="pi pi-chevron-left mr-1"></i> Anterior
                            </button>
                            <div class="flex items-center gap-6">
                                <div class="flex items-center gap-2">
                                    <span class="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase tracking-[0.1em]">Ver:</span>
                                    <select [(ngModel)]="itemsPorPaginaEstructura" (change)="paginaActualEstructura = 0"
                                            class="px-2 py-1 rounded-lg text-[10px] font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 focus:border-emerald-500/40 outline-none cursor-pointer">
                                        <option [value]="5">5</option>
                                        <option [value]="6">6</option>
                                        <option [value]="10">10</option>
                                        <option [value]="20">20</option>
                                        <option [value]="50">50</option>
                                        <option [value]="100">100</option>
                                    </select>
                                </div>
                                <span class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-white/40">
                                    Página <span class="text-emerald-600 dark:text-emerald-400">{{ paginaActualEstructura + 1 }}</span> de <span class="text-emerald-600 dark:text-emerald-400">{{ totalPaginasAreas || 1 }}</span>
                                </span>
                            </div>
                            <button (click)="cambiarPaginaAreas(1)" [disabled]="paginaActualEstructura + 1 >= totalPaginasAreas"
                                    class="px-4 py-2 text-[10px] bg-white dark:bg-white/5 text-slate-600 dark:text-white/50 border border-slate-200 dark:border-white/10 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 rounded-xl transition-all font-black uppercase tracking-widest cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed shadow-sm">
                                Siguiente <i class="pi pi-chevron-right ml-1"></i>
                            </button>
                        </div>
                    </div>
                </div>
            }

            <!-- CASO 3: PANEL OPERATIVO (FUNCIONARIO) -->
            @if (user.rol === 'FUNCIONARIO' && user.areaId && user.areaId != 0 && user.areaId != 'null') {
                <div class="space-y-6 animate-premium-entry">
                    <!-- DASHBOARD STATS FUNCIONARIO -->
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="relative bg-slate-900/40 backdrop-blur-3xl p-6 rounded-3xl border border-white/5 shadow-2xl flex items-center gap-5 group overflow-hidden">
                            <div class="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-amber-500/5 group-hover:from-amber-500/10 transition-all duration-500"></div>
                            <div class="w-14 h-14 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shadow-glow shadow-amber-500/10">
                                <i class="pi pi-users text-2xl"></i>
                            </div>
                            <div class="relative z-10">
                                <h3 class="text-3xl font-black text-white tracking-tighter leading-none mb-1">{{ stats.enEspera }}</h3>
                                <p class="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">En cola de espera</p>
                            </div>
                        </div>

                        <div class="relative bg-slate-900/40 backdrop-blur-3xl p-6 rounded-3xl border border-white/5 shadow-2xl flex items-center gap-5 group overflow-hidden">
                            <div class="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-purple-500/5 group-hover:from-purple-500/10 transition-all duration-500"></div>
                            <div class="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500 border border-purple-500/20 shadow-glow shadow-purple-500/10">
                                <i class="pi pi-clock text-2xl"></i>
                            </div>
                            <div class="relative z-10">
                                <h3 class="text-3xl font-black text-white tracking-tighter leading-none mb-1">{{ stats.enAtencion }}</h3>
                                <p class="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">En atención global</p>
                            </div>
                        </div>

                        <div class="relative bg-slate-900/40 backdrop-blur-3xl p-6 rounded-3xl border border-white/5 shadow-2xl flex items-center gap-5 group overflow-hidden">
                            <div class="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/5 group-hover:from-emerald-500/10 transition-all duration-500"></div>
                            <div class="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shadow-glow shadow-emerald-500/10">
                                <i class="pi pi-bell text-2xl"></i>
                            </div>
                            <div class="relative z-10">
                                <h3 class="text-3xl font-black text-white tracking-tighter leading-none mb-1">{{ stats.misAtenciones }}</h3>
                                <p class="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">Mis atenciones hoy</p>
                            </div>
                        </div>
                    </div>

                    <!-- ESTACIÓN DE ATENCIÓN (TICKET ACTUAL) + MONITOR DE VENTANILLA -->
                    <div class="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-6 animate-premium-entry">
                        
                        <!-- Lado Izquierdo: Control de Tickets -->
                        <div class="xl:col-span-2 relative bg-emerald-600/90 backdrop-blur-3xl rounded-3xl p-6 shadow-[0_30px_60px_-20px_rgba(16,185,129,0.3)] flex flex-col items-center justify-between gap-6 border border-white/20 overflow-hidden">
                            <div class="absolute -right-20 -bottom-20 w-80 h-80 bg-white/10 rounded-full blur-[80px]"></div>
                            
                            <ng-container *ngIf="turnoActual; else noTurnoTpl">
                                <div class="relative z-10 flex items-center gap-6 text-white w-full">
                                    <div class="w-16 h-16 bg-white/20 rounded-2xl backdrop-blur-md border border-white/30 flex items-center justify-center shadow-xl">
                                        <i class="pi pi-megaphone text-3xl"></i>
                                    </div>
                                    <div class="flex flex-col">
                                        <div class="flex items-center gap-3 mb-1">
                                            <span class="px-3 py-1 bg-white/10 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/20">ATENDIENDO AHORA</span>
                                            <span class="text-emerald-200 text-[9px] font-black uppercase tracking-widest italic" *ngIf="turnoActual.ventanilla">| MÓDULO {{ turnoActual.ventanilla }}</span>
                                        </div>
                                        <h2 class="text-4xl font-black tracking-tighter leading-none mb-1">{{ turnoActual.codigoTicket }}</h2>
                                        <p class="font-black text-sm opacity-90 uppercase tracking-tight italic">{{ turnoActual.nombreCiudadano || 'Ciudadano sin ID' }}</p>
                                    </div>
                                </div>
                                
                                <div class="relative z-10 grid grid-cols-2 lg:flex flex-wrap items-center gap-3 w-full">
                                    <button (click)="rellamarTurno()" class="flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3.5 bg-white/10 hover:bg-white/20 rounded-xl border border-white/20 text-white font-black text-[9px] uppercase tracking-[0.2em] transition-all cursor-pointer">
                                        <i class="pi pi-volume-up text-base"></i> RE-LLAMAR
                                    </button>
                                    <button (click)="regresarACola()" class="flex-grow md:flex-none flex items-center justify-center gap-2 px-5 py-3.5 bg-amber-400/20 hover:bg-amber-400/40 rounded-xl border border-amber-400/40 text-amber-200 font-black text-[9px] uppercase tracking-[0.2em] transition-all cursor-pointer">
                                        <i class="pi pi-undo text-base"></i> A ESPERA
                                    </button>
                                    <button (click)="finalizarAtencion()" class="flex-grow md:flex-none flex items-center justify-center gap-3 px-6 py-3.5 bg-white text-emerald-600 rounded-xl border-none font-black text-[10px] uppercase tracking-[0.3em] transition-all cursor-pointer shadow-lg hover:-translate-y-1 active:scale-95">
                                        <i class="pi pi-check-circle text-lg"></i> FINALIZAR
                                    </button>
                                </div>
                            </ng-container>

                            <ng-template #noTurnoTpl>
                                <div class="flex flex-col lg:flex-row items-center justify-between w-full h-full gap-6 relative z-10 px-2">
                                    <div class="text-center lg:text-left">
                                        <div class="flex items-center justify-center lg:justify-start gap-4 mb-3">
                                            <div class="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20">
                                                <i class="pi pi-user-plus text-lg"></i>
                                            </div>
                                            <div>
                                                <p class="text-white/40 text-[9px] font-black uppercase tracking-[0.3em] leading-none mb-1">Estado de Estación</p>
                                                <p class="text-white font-black text-lg tracking-tight uppercase">Esperando Turno</p>
                                            </div>
                                        </div>
                                        <p class="text-white/30 text-[9px] font-medium max-w-xs uppercase tracking-widest leading-relaxed">
                                            Actualmente hay <span class="text-emerald-400 font-black">{{ cola.length }}</span> personas en cola esperando atención.
                                        </p>
                                    </div>
                                    
                                    <button (click)="llamarSiguiente()" 
                                            class=" group relative overflow-hidden px-8 py-4 bg-white text-emerald-600 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] transition-all cursor-pointer border-none shadow-[0_20px_40px_-10px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95">
                                        <span class="relative z-10 flex items-center gap-3">
                                            LLAMAR SIGUIENTE <i class="pi pi-arrow-right animate-pulse"></i>
                                        </span>
                                    </button>
                                </div>
                            </ng-template>
                        </div>

                        <!-- Lado Derecho: Monitor de Ventanilla -->
                        <div class="relative bg-slate-950/60 backdrop-blur-3xl rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col justify-between p-6 group h-full">
                            <div class="flex items-center justify-between mb-4">
                                <div class="flex items-center gap-3">
                                    <div class="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                        <i class="pi pi-video text-xs"></i>
                                    </div>
                                    <span class="text-[9px] font-black text-white/60 uppercase tracking-[0.2em]">Monitor Ciudadano</span>
                                </div>
                                <span class="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded-md text-[7px] font-black tracking-widest border border-emerald-500/20 italic">EN VIVO</span>
                            </div>

                            <!-- MINI PLAYER PREVIEW -->
                            <div class="flex-grow rounded-2xl bg-black/40 border border-white/5 relative overflow-hidden mb-4 group-hover:border-emerald-500/40 transition-all flex items-center justify-center min-h-[100px]">
                                <div class="text-center px-4">
                                    <i class="pi pi-id-card text-xl text-emerald-500/20 mb-1"></i>
                                    <p class="text-[8px] font-black text-white/20 uppercase tracking-[0.3em] leading-relaxed">Presentando de {{ areaNombre }}</p>
                                </div>
                                <div class="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 to-transparent flex flex-col gap-2">
                                    <button (click)="abrirModalCampanas()" class="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[8px] font-black tracking-[0.2em] border-none cursor-pointer transition-all active:scale-95 shadow-md">
                                        GESTIONAR MEDIOS
                                    </button>
                                </div>
                            </div>

                            <p class="text-[7px] font-black text-white/30 uppercase tracking-widest text-center">Modo Ventanilla Activo</p>
                        </div>
                    </div>

                    <!-- TABLA DE ESPERA GLASS -->
                    <div class="bg-white/80 dark:bg-slate-900/40 backdrop-blur-3xl rounded-[3.5rem] border border-slate-200/80 dark:border-white/5 shadow-xl overflow-hidden mt-12 mb-10">
                        <div class="p-8 border-b border-slate-200/80 dark:border-white/5 flex flex-col md:flex-row justify-between items-center bg-slate-50/50 dark:bg-white/2 gap-6">
                            <div class="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
                                <div class="flex items-center gap-4">
                                    <h2 class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter uppercase">Fila de Atención</h2>
                                    <span class="px-4 py-1.5 bg-emerald-100 dark:bg-emerald-600/20 text-emerald-700 dark:text-emerald-400 text-[10px] font-black uppercase tracking-[0.3em] rounded-full border border-emerald-300 dark:border-emerald-500/30 whitespace-nowrap">
                                        {{ cola.length }} Ciudadanos
                                    </span>
                                </div>
                                <div class="relative w-full sm:w-64">
                                    <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/30 text-sm"></i>
                                    <input type="text" [(ngModel)]="terminoBusquedaCola" placeholder="Buscar ticket o nombre..." 
                                           class="w-full pl-10 pr-4 py-3 bg-white dark:bg-black/20 border border-slate-200 dark:border-white/10 rounded-2xl text-slate-700 dark:text-white text-[11px] font-black uppercase tracking-[0.1em] placeholder:text-slate-400 dark:placeholder:text-white/20 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all">
                                </div>
                            </div>
                            <button (click)="refrescarDatos()" class="px-8 py-4 bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 rounded-2xl border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white font-black text-[10px] uppercase tracking-[0.4em] transition-all cursor-pointer outline-none active:scale-95 group focus:border-emerald-500/50 w-full md:w-auto whitespace-nowrap">
                                <i class="pi pi-sync mr-3 group-hover:rotate-180 transition-transform"></i> Refrescar Cola
                            </button>
                        </div>
                        
                        <div class="p-8 space-y-4 max-h-[600px] overflow-y-auto custom-scrollbar">
                            @for (ticket of colaFiltrada; track ticket.id; let idx = $index) {
                                <div class="bg-white dark:bg-white/[0.02] hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-all py-4 px-8 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm dark:shadow-none flex flex-col md:flex-row items-center justify-between gap-6 group">
                                    <div class="flex items-center gap-8">
                                        <span class="text-[12px] font-black text-slate-300 dark:text-white/10 w-6 text-right italic">{{ idx + 1 }}</span>
                                        <div class="h-10 w-1 bg-emerald-500/30 rounded-full group-hover:bg-emerald-500 transition-colors"></div>
                                        <span class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter w-28 italic">{{ ticket.codigoTicket }}</span>
                                        <div class="flex flex-col">
                                            <span class="text-[10px] font-black text-emerald-600 dark:text-emerald-400/60 uppercase tracking-[0.3em] leading-none mb-1">{{ ticket.nombreCiudadano || ' Ciudadano sin Identificar' }} <span *ngIf="ticket.dniCiudadano" class="text-slate-500 dark:text-white/30 ml-2 border-l border-slate-300 dark:border-white/10 pl-2">DNI: {{ ticket.dniCiudadano }}</span></span>
                                            <span class="text-[9px] font-bold text-slate-400 dark:text-white/20 uppercase tracking-[0.1em]">Llegada: <span class="text-slate-600 dark:text-white/40 ml-1">{{ (ticket.fechaHoraCreacion || ticket.fechaCreacion) | date:'dd/MM/yyyy hh:mm:ss a' }}</span></span>
                                        </div>
                                    </div>
                                    <button (click)="llamarTicketPorId(ticket.id)"
                                            class="w-full md:w-auto px-10 py-3.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-emerald-600 dark:hover:bg-emerald-600 text-slate-700 dark:text-white hover:text-white font-black text-[11px] uppercase tracking-[0.3em] border border-slate-200 dark:border-white/10 hover:border-emerald-500 dark:hover:border-emerald-500 transition-all cursor-pointer shadow-lg outline-none active:scale-95">
                                        Llamar Ahora
                                    </button>
                                </div>
                            } @empty {
                                <div class="py-24 text-center">
                                    <div class="w-20 h-20 bg-slate-100 dark:bg-white/5 rounded-full flex items-center justify-center text-slate-300 dark:text-white/10 mx-auto mb-6">
                                        <i class="pi pi-inbox text-4xl"></i>
                                    </div>
                                    <p class="text-slate-400 dark:text-white/20 font-black uppercase tracking-[0.5em] text-xs italic">Terminal Desocupada - No hay personas en cola</p>
                                </div>
                            }
                        </div>
                    </div>
                </div>
            }

        </div>

        <ng-template #loadingTpl>
            <div class="min-h-[70vh] flex flex-col items-center justify-center">
                <div class="relative w-24 h-24 mb-10">
                    <div class="absolute inset-0 border-4 border-emerald-500/20 rounded-full"></div>
                    <div class="absolute inset-0 border-4 border-emerald-500 rounded-full animate-premium-loading border-t-transparent"></div>
                    <div class="absolute inset-0 flex items-center justify-center">
                        <i class="pi pi-shield text-3xl text-emerald-400 animate-pulse"></i>
                    </div>
                </div>
                <p class="text-white/40 font-black uppercase tracking-[0.5em] text-[10px] animate-premium-entry stagger-2">
                    Autenticando Command Center Municipal...
                </p>
            </div>
        </ng-template>

        <!-- DIÁLOGOS ADMINISTRATIVOS (GLASS THEME) -->

        <!-- MODAL: NUEVA/EDITAR ÁREA -->
        <p-dialog [visible]="showModalArea" (visibleChange)="showModalArea = $event" (onHide)="showModalArea = false"
                  [header]="areaEdicion.idArea ? 'Actualizar Dependencia' : 'Fundar Nueva Gerencia'" 
                  [modal]="true" [draggable]="false" [resizable]="false" 
                  styleClass="custom-dialog" [style]="{width: '550px'}" appendTo="body">
            <div class="space-y-5 pt-6 px-1">
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] pl-2">Identificación Orgánica</label>
                    <input pInputText [(ngModel)]="areaEdicion.nombre" placeholder="Ej. Gerencia de Urbanismo" class="w-full" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-2 relative group/codigo">
                        <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2 flex justify-between items-center pr-2">
                            Siglas / Código
                            <i *ngIf="!areaEdicion.idArea && areaEdicion.idAreaPadre" class="pi pi-magic-wand text-emerald-400 text-xs" title="Auto-generado"></i>
                        </label>
                        <!-- Campo editable: solo para áreas raíz o edición -->
                        <input *ngIf="!areaEdicion.idAreaPadre || areaEdicion.idArea" 
                               pInputText [(ngModel)]="areaEdicion.numArea" 
                               [placeholder]="areaEdicion.idArea ? '' : 'URB-01'" 
                               class="w-full" />
                        <!-- Bloque informativo solo lectura: para áreas hija nuevas -->
                        <div *ngIf="areaEdicion.idAreaPadre && !areaEdicion.idArea"
                             class="w-full px-4 py-3 bg-emerald-500/5 border border-emerald-500/20 rounded-lg text-emerald-400/70 text-xs font-bold uppercase tracking-widest flex items-center gap-3">
                            <i class="pi pi-cog animate-spin text-emerald-500"></i>
                            <span>El sistema genera el código automáticamente</span>
                        </div>
                        <!-- Tooltip Edición (editable) -->
                        <div *ngIf="areaEdicion.idArea" class="absolute bottom-full left-0 mb-2 w-52 bg-slate-900 border border-white/10 text-white/80 text-[10px] p-3 rounded-xl shadow-2xl opacity-0 group-hover/codigo:opacity-100 transition-opacity pointer-events-none z-50 leading-relaxed">
                            <span class="text-cyan-400 font-bold uppercase tracking-widest block mb-1">Editable</span>
                            Puede modificar las siglas. El código no puede repetirse en el sistema.
                        </div>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Centro de Costo</label>
                        <input pInputText [(ngModel)]="areaEdicion.centroCosto" placeholder="100.2" class="w-full" />
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Descripción de Funciones</label>
                    <textarea pTextarea [(ngModel)]="areaEdicion.descripcion" rows="2" class="w-full" placeholder="Detalle las competencias..."></textarea>
                </div>
                <div class="flex justify-end gap-4 mt-6 bg-white/[0.03] p-4 rounded-xl border border-white/5">
                    <button (click)="showModalArea = false" class="px-6 py-2.5 bg-transparent text-white/40 hover:text-white font-bold text-[10px] tracking-widest transition-all cursor-pointer border-none uppercase">DESCARTAR</button>
                    <button [disabled]="saving" (click)="guardarArea()"
                            class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[10px] tracking-[0.1em] transition-all cursor-pointer border-none shadow-lg shadow-emerald-600/20 active:scale-95">
                        {{ saving ? '...' : (areaEdicion.idArea ? 'ACTUALIZAR' : 'FUNDAR GERENCIA') }}
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: ACTIVAR PERSONAL -->
        <p-dialog [(visible)]="showModalPersonal" header="Sincronización de Personal" 
                  [modal]="true" [closable]="false" [draggable]="false" [resizable]="false"
                  styleClass="custom-dialog" [style]="{width: '850px'}" appendTo="body">
            <div class="space-y-6 pt-8">
                <div class="px-4 py-2 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 inline-flex items-center gap-3 mb-4">
                    <div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-glow shadow-emerald-400"></div>
                    <span class="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em]">Cola de Homologación Pendiente</span>
                </div>
                
                <div class="space-y-4 max-h-[500px] overflow-y-auto px-2 custom-scrollbar">
                    @for (user of personalPendiente; track user.id) {
                        <div class="group/user bg-white/[0.03] hover:bg-white/[0.06] p-6 rounded-2xl border border-white/5 transition-all flex flex-col md:flex-row items-center justify-between gap-6">
                            <div class="flex items-center gap-6">
                                <div class="w-14 h-14 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                    <i class="pi pi-user-check text-xl"></i>
                                </div>
                                <div class="text-left">
                                    <p class="font-bold text-white text-lg tracking-tight leading-none mb-1 uppercase">{{ user.nombreCompleto }}</p>
                                    <p class="text-[10px] font-medium text-white/30 uppercase tracking-[0.2em]">{{ user.email }}</p>
                                </div>
                            </div>
                            <div class="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
                              <p-select [options]="listaAreasPlana" [(ngModel)]="user.tempAreaId" 
                                        optionLabel="nombre" optionValue="idArea" appendTo="body"
                                        placeholder="Vincular a Unidad..." class="w-full md:w-64"></p-select>
                              <button (click)="activarFuncionario(user)" 
                                      [disabled]="!user.tempAreaId"
                                      class="w-full md:w-auto px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[11px] tracking-[0.15em] transition-all cursor-pointer border-none shadow-md disabled:opacity-20 uppercase">
                                  Habilitar
                              </button>
                            </div>
                        </div>
                    } @empty {
                        <div class="py-32 text-center bg-white/[0.02] rounded-[3rem] border border-dashed border-white/10">
                            <div class="w-24 h-24 bg-emerald-500/5 rounded-full flex items-center justify-center text-emerald-500/20 mx-auto mb-8">
                                <i class="pi pi-verified text-6xl"></i>
                            </div>
                            <h4 class="text-white/60 font-black uppercase tracking-[0.4em] text-sm">Padrón Depurado</h4>
                            <p class="text-white/20 text-[10px] font-medium uppercase tracking-widest mt-2">No hay personal sin asignar en el sistema</p>
                        </div>
                    }
                </div>
                <!-- Footer: botón cerrar explícito -->
                <div class="flex justify-end mt-6 pt-4 border-t border-white/5">
                    <button (click)="cerrarModalPersonal()" 
                            class="px-6 py-2.5 bg-transparent text-white/40 hover:text-white font-bold text-[10px] tracking-widest transition-all cursor-pointer border border-white/10 hover:border-white/30 rounded-xl uppercase">
                        <i class="pi pi-times mr-2"></i>Cerrar
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: GESTIÓN COMPLETA DE USUARIOS -->
        <p-dialog [visible]="showModalGestionUsuarios" (visibleChange)="showModalGestionUsuarios = $event" (onHide)="showModalGestionUsuarios = false" header="Bóveda de Identidades" 
                  [modal]="true" styleClass="custom-dialog" [style]="{width: '1000px'}" appendTo="body">
            <div class="pt-8">
                <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-6 bg-white/[0.03] p-6 rounded-2xl border border-white/5">
                    <div>
                        <h4 class="text-white font-bold text-lg tracking-tight uppercase leading-none mb-2">Maestro de Accesos</h4>
                        <p class="text-white/40 text-[10px] font-medium uppercase tracking-[0.2em] flex items-center gap-2">
                             <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
                             {{ usuariosSistema.length }} Operadores
                        </p>
                    </div>
                    <button (click)="abrirModalCrearUsuario()" class="flex items-center gap-3 px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[11px] tracking-[0.2em] border-none transition-all cursor-pointer shadow-lg active:scale-95">
                        <i class="pi pi-user-plus text-base"></i> NUEVA ALTA
                    </button>
                </div>
                
                <!-- FILTROS PREMIUM DE BÚSQUEDA -->
                <div class="flex flex-col md:flex-row items-center gap-4 bg-white/[0.03] p-4 rounded-2xl border border-white/5 mb-6">
                    <div class="flex-1 relative group w-full">
                        <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 text-sm z-20"></i>
                        <input pInputText type="text" [(ngModel)]="filtroNombreUsuario" (input)="listarTodoElPersonal()" 
                               placeholder="Buscar por nombre..." 
                               style="padding-left: 2.7rem !important;"
                               class="w-full pr-4 py-3 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 placeholder-slate-400 dark:placeholder-white/30 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                    </div>
                    <div class="w-full md:w-56">
                        <p-select [options]="listaAreasPlana" [(ngModel)]="filtroAreaUsuario" (onChange)="listarTodoElPersonal()" 
                                  optionLabel="nombre" optionValue="idArea" placeholder="Filtrar por Área..." appendTo="body"
                                  class="w-full"></p-select>
                    </div>
                    <div class="w-full md:w-44">
                        <p-select [options]="[{label: 'ACTIVO', value: 'ACTIVO'}, {label: 'DE BAJA', value: 'DE_BAJA'}]" 
                                  [(ngModel)]="filtroEstadoUsuario" (onChange)="listarTodoElPersonal()" 
                                  optionLabel="label" optionValue="value" placeholder="Estado..." appendTo="body"
                                  class="w-full"></p-select>
                    </div>
                    <button (click)="resetearFiltrosUsuarios()" 
                            class="w-full md:w-auto px-4 py-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[11px] font-black uppercase tracking-wider border border-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                        <i class="pi pi-refresh"></i> Reset
                    </button>
                </div>

                <div class="space-y-4 max-h-[550px] overflow-y-auto px-2 custom-scrollbar">
                    @for (u of usuariosSistema; track u.id) {
                        <div class="group/row bg-white/[0.02] hover:bg-white/[0.06] p-6 rounded-[2rem] border border-white/5 hover:border-white/10 flex items-center justify-between transition-all shadow-lg">
                            <div class="flex items-center gap-6">
                                <div class="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 group-hover/row:text-emerald-400 group-hover/row:scale-110 transition-all duration-300">
                                    <i class="pi pi-id-card text-xl"></i>
                                </div>
                                <div>
                                    <p class="font-black text-white text-lg tracking-tight leading-none mb-1 uppercase">{{ u.nombreCompleto }}</p>
                                    <p class="text-[9px] font-black text-emerald-400/50 uppercase tracking-[0.4em] italic">{{ u.rol }}</p>
                                </div>
                            </div>
                            <div class="flex items-center gap-6">
                                <div class="hidden sm:flex flex-col items-end mr-4">
                                    <span class="text-[10px] font-black uppercase text-white/20 tracking-widest mb-1">{{ u.email }}</span>
                                    <span *ngIf="u.ventanilla" class="px-2 py-0.5 bg-white/5 rounded text-[8px] font-black text-white/40 border border-white/5">BOX: {{ u.ventanilla }}</span>
                                </div>
                                <span class="px-4 py-1.5 rounded-xl text-[9px] font-black border tracking-[0.2em] shadow-inner" 
                                      [class.border-green-500/20]="u.activo" [class.text-green-500]="u.activo" [class.bg-green-500/5]="u.activo"
                                      [class.border-red-500/20]="!u.activo" [class.text-red-500]="!u.activo" [class.bg-red-500/5]="!u.activo">
                                    {{ u.activo ? 'ACTIVO' : 'DE BAJA' }}
                                </span>
                                <div class="flex items-center gap-3">
                                    <button (click)="abrirModalEditarUsuario(u)" class="w-11 h-11 rounded-xl bg-white/5 border border-white/10 text-white/30 hover:text-emerald-400 hover:bg-white/10 hover:border-emerald-500/30 transition-all cursor-pointer"><i class="pi pi-pencil"></i></button>
                                    <button (click)="toggleEstadoUsuario(u)" class="w-11 h-11 rounded-xl bg-white/5 border border-white/10 transition-all cursor-pointer hover:scale-110" [class.text-red-500]="u.activo" [class.text-green-500]="!u.activo"><i [class]="u.activo ? 'pi pi-user-minus' : 'pi pi-user-plus'"></i></button>
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </p-dialog>

        <!-- FORMULARIO DE USUARIO (HIJO DE GESTION) -->
        <p-dialog [visible]="showModalUsuarioForm" (visibleChange)="showModalUsuarioForm = $event" (onHide)="showModalUsuarioForm = false; cerrarFormPassword();"
                  [header]="usuarioEdicion.id ? 'Refinar Perfil' : 'Alta de Personal Municipal'" 
                  [modal]="true" styleClass="custom-dialog" [baseZIndex]="10000" [style]="{width: '550px'}" appendTo="body">
            <div class="space-y-5 pt-6 px-1">
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Identidad Ciudadana</label>
                    <input pInputText [(ngModel)]="usuarioEdicion.nombreCompleto" placeholder="Funcionario" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Email Institucional</label>
                    <input pInputText [(ngModel)]="usuarioEdicion.email" placeholder="email@municipio.gob.pe" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Contraseña</label>
                    <input pInputText type="password" [(ngModel)]="usuarioEdicion.password" 
                           [placeholder]="usuarioEdicion.id ? 'Dejar en blanco para mantener actual' : 'Nueva contraseña'" 
                           class="w-full" />
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-2">
                        <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Rol</label>
                        <p-select [options]="rolesSistema" [(ngModel)]="usuarioEdicion.rol" class="w-full" 
                                  optionLabel="label" optionValue="value" appendTo="body"></p-select>
                    </div>
                    <div class="flex flex-col gap-2">
                        <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Terminal</label>
                        <input pInputText [(ngModel)]="usuarioEdicion.ventanilla" placeholder="01" class="w-full" />
                    </div>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Sede</label>
                    <p-select [options]="listaAreasPlana" [(ngModel)]="usuarioEdicion.areaId" 
                               appendTo="body" optionLabel="nombre" optionValue="idArea" class="w-full" placeholder="Seleccione..."></p-select>
                </div>

                <!-- SECCIÓN RESETEAR CONTRASEÑA (solo en modo edición, solo admin) -->
                <div *ngIf="usuarioEdicion.id" class="border border-amber-500/20 rounded-xl overflow-hidden">
                    <button (click)="toggleFormPassword()"
                            class="w-full flex items-center justify-between px-4 py-3 bg-amber-500/5 hover:bg-amber-500/10 transition-all cursor-pointer border-none text-left">
                        <span class="flex items-center gap-3">
                            <i class="pi pi-key text-amber-400"></i>
                            <span class="text-[10px] font-bold text-amber-400/80 uppercase tracking-widest">Gestionar Contraseña</span>
                        </span>
                        <i class="pi text-amber-400/40 text-xs" [ngClass]="showFormPassword ? 'pi-chevron-up' : 'pi-chevron-down'"></i>
                    </button>

                    <div *ngIf="showFormPassword" class="px-4 pb-4 pt-3 space-y-4 bg-amber-500/[0.03]">

                        <!-- Instrucción para el admin -->
                        <div class="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                            <i class="pi pi-info-circle text-blue-400 mt-0.5 shrink-0"></i>
                            <p class="text-[9px] text-blue-300/80 leading-relaxed">
                                Establece una nueva contraseña y <strong>comunícasela al usuario</strong> para que pueda ingresar. El usuario no puede cambiarla por su cuenta.
                            </p>
                        </div>

                        <!-- Botón generar contraseña temporal -->
                        <button (click)="generarPasswordTemporal()"
                                class="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-amber-500/40 text-white/60 hover:text-amber-300 rounded-lg font-bold text-[9px] tracking-[0.15em] border-none transition-all cursor-pointer flex items-center justify-center gap-2">
                            <i class="pi pi-refresh"></i>
                            GENERAR CONTRASEÑA TEMPORAL AUTOMÁTICA
                        </button>

                        <!-- Banner que muestra la contraseña a comunicar -->
                        <div *ngIf="nuevaPassword" class="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                            <p class="text-[8px] text-emerald-400/60 uppercase tracking-widest mb-1 font-bold">Contraseña a comunicar al usuario:</p>
                            <div class="flex items-center justify-between gap-3">
                                <span class="text-emerald-300 font-mono font-black text-lg tracking-widest select-all">{{ nuevaPassword }}</span>
                                <button (click)="copiarAlPortapapeles(nuevaPassword)"
                                        class="shrink-0 px-3 py-1.5 bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/30 text-emerald-300 rounded-lg text-[9px] font-bold tracking-widest cursor-pointer transition-all border-none flex items-center gap-1.5">
                                    <i class="pi pi-copy text-xs"></i> COPIAR
                                </button>
                            </div>
                        </div>

                        <!-- Campos manuales -->
                        <div class="grid grid-cols-2 gap-3">
                            <div class="flex flex-col gap-1.5">
                                <label class="text-[9px] font-bold text-white/40 uppercase tracking-[0.15em] pl-1">Nueva Contraseña</label>
                                <input pInputText [(ngModel)]="nuevaPassword" placeholder="Escribe o genera" class="w-full text-sm" />
                            </div>
                            <div class="flex flex-col gap-1.5">
                                <label class="text-[9px] font-bold text-white/40 uppercase tracking-[0.15em] pl-1">Confirmar</label>
                                <input pInputText [(ngModel)]="confirmarPassword" placeholder="Repite" class="w-full text-sm" />
                            </div>
                        </div>

                        <!-- Validaciones -->
                        <div *ngIf="nuevaPassword && confirmarPassword && nuevaPassword !== confirmarPassword"
                             class="text-[9px] text-red-400 font-bold uppercase tracking-widest pl-1">
                            <i class="pi pi-times-circle mr-1"></i>Las contraseñas no coinciden
                        </div>
                        <div *ngIf="nuevaPassword && nuevaPassword.length >= 4 && nuevaPassword === confirmarPassword"
                             class="text-[9px] text-emerald-400 font-bold uppercase tracking-widest pl-1">
                            <i class="pi pi-check-circle mr-1"></i>Listo para aplicar
                        </div>
                        <div *ngIf="nuevaPassword && nuevaPassword.length < 4"
                             class="text-[9px] text-amber-400 font-bold uppercase tracking-widest pl-1">
                            <i class="pi pi-exclamation-triangle mr-1"></i>Mínimo 4 caracteres
                        </div>

                        <!-- Botón aplicar -->
                        <button [disabled]="savingPassword || !nuevaPassword || nuevaPassword !== confirmarPassword || nuevaPassword.length < 4"
                                (click)="ejecutarResetPassword()"
                                class="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-lg font-bold text-[10px] tracking-[0.15em] border-none transition-all cursor-pointer active:scale-95">
                            <i class="pi pi-check mr-2"></i>{{ savingPassword ? 'APLICANDO...' : 'CONFIRMAR CAMBIO DE CONTRASEÑA' }}
                        </button>
                    </div>
                </div>

                <div class="flex justify-end gap-4 mt-6 bg-white/[0.03] p-4 rounded-xl border border-white/5">
                    <button (click)="showModalUsuarioForm = false" class="px-6 py-2.5 bg-transparent text-white/40 hover:text-white font-bold text-[10px] tracking-widest transition-all cursor-pointer border-none uppercase">DESCARTAR</button>
                    <button [disabled]="saving" (click)="guardarUsuario()"
                            class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[10px] tracking-[0.1em] transition-all cursor-pointer border-none shadow-lg active:scale-95">
                        {{ saving ? '...' : 'GUARDAR' }}
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: GESTOR DE MONITORES TV -->
        <p-dialog [visible]="showModalGestorTvs" (visibleChange)="showModalGestorTvs = $event" (onHide)="showModalGestorTvs = false" header="Terminales de Salida TV" 
                  [modal]="true" styleClass="custom-dialog" [style]="{width: '950px'}" appendTo="body">
            <div class="pt-8">
                <div class="flex justify-between items-center mb-12 bg-white/[0.03] p-8 rounded-[3rem] border border-white/5">
                    <div class="flex items-center gap-6">
                        <div class="w-16 h-16 rounded-[1.5rem] bg-emerald-600/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                            <i class="pi pi-desktop text-3xl"></i>
                        </div>
                        <div>
                            <h4 class="text-white font-black text-xl tracking-tighter uppercase italic leading-none mb-2">Red de Visualización</h4>
                            <p class="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] flex items-center gap-2">
                                <span class="w-2 h-2 rounded-full bg-emerald-500 shadow-glow shadow-emerald-400"></span>
                                {{ pantallas.length }} Monitores Activos
                            </p>
                        </div>
                    </div>
                    <button (click)="abrirModalPantalla()" class="flex items-center gap-4 px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl font-black text-[11px] tracking-[0.3em] border-none transition-all cursor-pointer shadow-xl shadow-emerald-600/20 active:scale-95">
                        <i class="pi pi-plus-circle text-lg"></i> REGISTRAR NUEVA TV
                    </button>
                </div>
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-8 max-h-[500px] overflow-y-auto px-2 custom-scrollbar">
                    @for (p of pantallas; track p.id) {
                        <div class="group bg-white/[0.02] hover:bg-white/[0.06] p-8 rounded-[2.5rem] border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col shadow-xl">
                            <div class="flex justify-between items-start mb-8">
                                <div class="flex items-center gap-5">
                                    <div class="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/30 group-hover:text-emerald-400 transition-all duration-500 rotate-3 group-hover:rotate-0">
                                        <i class="pi pi-desktop text-2xl"></i>
                                    </div>
                                    <div>
                                        <p class="font-black text-white text-lg tracking-tight uppercase leading-none mb-1">{{ p.nombre }}</p>
                                        <p class="text-[9px] font-black text-white/20 uppercase tracking-[0.4em] italic">{{ p.ubicacion }}</p>
                                    </div>
                                </div>
                                <div class="flex items-center gap-2">
                                    <button (click)="togglePausaCampanas(p)" [pTooltip]="p.campanasPausadas ? 'Reanudar campañas' : 'Pausar campañas'" class="w-9 h-9 rounded-xl border transition-all cursor-pointer" [class.bg-amber-500/20]="p.campanasPausadas" [class.border-amber-500/30]="p.campanasPausadas" [class.text-amber-400]="p.campanasPausadas" [class.bg-white/5]="!p.campanasPausadas" [class.border-white/10]="!p.campanasPausadas" [class.text-white/30]="!p.campanasPausadas"><i class="pi" [class.pi-pause-circle]="!p.campanasPausadas" [class.pi-play-circle]="p.campanasPausadas"></i></button>
                                    <button (click)="abrirEnlaceMonitor(p.id)" pTooltip="Abrir Monitor" class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white/30 hover:text-emerald-400 hover:bg-white/10 transition-all cursor-pointer"><i class="pi pi-external-link"></i></button>
                                    <button (click)="abrirModalPantalla(p)" class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 text-white/30 hover:text-emerald-400 hover:bg-white/10 transition-all cursor-pointer"><i class="pi pi-pencil"></i></button>
                                    <button (click)="toggleEstadoPantalla(p)" class="w-9 h-9 rounded-xl bg-white/5 border border-white/10 transition-all cursor-pointer" [class.text-red-500]="p.activo" [class.text-green-500]="!p.activo"><i [class]="p.activo ? 'pi pi-power-off' : 'pi pi-play-circle'"></i></button>
                                </div>
                            </div>
                            <div class="flex flex-wrap gap-2 pt-4 border-t border-white/5">
                                <span *ngFor="let nombre of p.areaNombres" class="px-4 py-1.5 bg-emerald-500/5 text-emerald-300 text-[9px] font-black rounded-full border border-emerald-500/10 uppercase tracking-widest">{{ nombre }}</span>
                                <span *ngIf="!p.areaNombres?.length" class="text-[8px] font-black text-red-400/40 uppercase tracking-[0.3em] italic p-2">Sin Unidades Vinculadas</span>
                            </div>

                            <!-- PERSONAL RESPONSABLE -->
                            <div class="mt-4 flex flex-col gap-2">
                                <span class="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] ml-2">Personal Asignado:</span>
                                <div class="flex flex-wrap gap-2">
                                    @for (f of getFuncionariosPorPantalla(p); track f.id) {
                                        <div class="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl border border-white/5 flex items-center gap-2 transition-all">
                                            <div class="w-1.5 h-1.5 rounded-full" [class.bg-emerald-500]="f.activo" [class.bg-red-500]="!f.activo"></div>
                                            <span class="text-[9px] font-bold text-white/60 uppercase tracking-tight">{{ f.nombreCompleto }}</span>
                                        </div>
                                    } @empty {
                                        <span class="text-[8px] font-black text-white/10 uppercase italic ml-2">No hay personal en estas áreas</span>
                                    }
                                </div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </p-dialog>

        <!-- FORMULARIO DE PANTALLA -->
        <p-dialog [visible]="showModalPantalla" (visibleChange)="showModalPantalla = $event" (onHide)="showModalPantalla = false"
                  [header]="pantallaEdicion.id ? 'Configuración de Monitor' : 'Alta de Nueva Pantalla TV'" 
                  [modal]="true" styleClass="custom-dialog" [baseZIndex]="10000" [style]="{width: '550px'}" appendTo="body">
            <div class="space-y-5 pt-6 px-1">
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Descripción</label>
                    <input pInputText [(ngModel)]="pantallaEdicion.nombre" placeholder="TV Hall Principal" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Zona</label>
                    <input pInputText [(ngModel)]="pantallaEdicion.ubicacion" placeholder="Primer Piso" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Repeticiones TTS</label>
                    <p-inputNumber [(ngModel)]="pantallaEdicion.repeticionesVoz" [showButtons]="true" [min]="1" [max]="5" class="w-full" suffix=" Veces"></p-inputNumber>
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-cyan-400 uppercase tracking-[0.2em] pl-2">Áreas Vinculadas</label>
                    <p-multiSelect [options]="listaAreasPlana" [(ngModel)]="pantallaEdicion.areaIds" 
                                  optionLabel="nombre" optionValue="idArea" appendTo="body"
                                  placeholder="Seleccione..." class="w-full" styleClass="w-full"></p-multiSelect>
                </div>

                <div class="border-t border-white/10 pt-4">
                    <label class="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em] pl-2 mb-3 block">Programación de Campañas</label>
                    <div class="grid grid-cols-2 gap-4">
                        <div class="flex flex-col gap-2">
                            <label class="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Hora Inicio</label>
                            <p-inputMask mask="99:99" [(ngModel)]="pantallaEdicion.horaInicio" placeholder="08:00" class="w-full"></p-inputMask>
                        </div>
                        <div class="flex flex-col gap-2">
                            <label class="text-[9px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Hora Fin</label>
                            <p-inputMask mask="99:99" [(ngModel)]="pantallaEdicion.horaFin" placeholder="18:00" class="w-full"></p-inputMask>
                        </div>
                    </div>
                    <p class="text-[8px] text-white/30 mt-2 pl-2 uppercase tracking-widest">Dejar vacío para mostrar 24/7</p>
                </div>

                <div class="flex justify-end gap-4 mt-6 bg-white/[0.03] p-4 rounded-xl border border-white/5">
                    <button type="button" (click)="cerrarPantallaTV()" class="px-6 py-2.5 bg-transparent text-white/40 hover:text-white font-bold text-[10px] tracking-widest transition-all cursor-pointer border-none uppercase">CERRAR</button>
                    <button type="button" [disabled]="saving" (click)="guardarPantalla()"
                            class="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[10px] tracking-[0.1em] transition-all cursor-pointer border-none shadow-lg active:scale-95">
                        {{ saving ? 'GUARDANDO...' : 'GUARDAR' }}
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: LANZAMIENTO MANUAL (FALLBACK CUANDO NO HAY VENTANILLA) -->
        <p-dialog [visible]="showModalLanzarManual" (visibleChange)="showModalLanzarManual = $event" (onHide)="showModalLanzarManual = false" header="Seleccionar Monitor de Destino" 
                  [modal]="true" styleClass="custom-dialog" [baseZIndex]="10000" [style]="{width: '500px'}" appendTo="body">
            <div class="py-6">
                <p class="text-[10px] text-white/60 uppercase font-black tracking-widest mb-6 border-l-4 border-pink-500 pl-4">
                    {{ tempCampanaId !== -1 ? 'Escoge la pantalla donde deseas proyectar:' : 'Escoge la pantalla que deseas liberar:' }}
                </p>
                <div class="space-y-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                    <button *ngFor="let p of pantallas" 
                            (click)="seleccionarDestinoManual(p)"
                            class="w-full bg-white/5 hover:bg-white/10 p-4 rounded-2xl border border-white/10 flex justify-between items-center transition-all cursor-pointer group active:scale-95">
                        <div class="flex items-center gap-4">
                            <i class="pi pi-desktop text-cyan-400 text-xl"></i>
                            <span class="text-xs font-bold text-white uppercase tracking-wider">{{p.nombre}}</span>
                        </div>
                        <i class="pi pi-chevron-right text-white/20 group-hover:text-pink-400"></i>
                    </button>
                    <div *ngIf="pantallas.length === 0" class="text-center py-10 opacity-30 text-xs uppercase tracking-widest">
                        No hay pantallas registradas
                    </div>
                </div>
            </div>
            <ng-template #footer>
                <button (click)="showModalLanzarManual = false" class="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white font-black text-[9px] uppercase tracking-widest rounded-xl border border-white/10 cursor-pointer">
                    Cerrar
                </button>
            </ng-template>
        </p-dialog>

        <!-- MODAL: ESTADÍSTICAS GLOBALES -->
        <p-dialog [visible]="showModalStatsGlobal" (visibleChange)="showModalStatsGlobal = $event" (onHide)="showModalStatsGlobal = false" header="Inteligencia Municipal" 
                  [modal]="true" styleClass="custom-dialog" [style]="{width: '950px'}" appendTo="body">
            <div class="pt-6">
                <!-- TABS DE INTELIGENCIA -->
                <div class="flex flex-wrap items-center justify-center gap-4 mb-8">
                    <div class="flex items-center gap-2 bg-black/40 p-2 rounded-2xl border border-white/10 shadow-inner">
                        <button (click)="setStatsTab('ciudadanos')" 
                                [ngClass]="activeStatsTab === 'ciudadanos' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-transparent text-white/40 hover:text-white/60 hover:bg-white/5'"
                                class="px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-transparent cursor-pointer">
                            Ciudadanía
                        </button>
                        <button (click)="setStatsTab('operatividad')" 
                                [ngClass]="activeStatsTab === 'operatividad' ? 'bg-emerald-600 text-white shadow-lg' : 'bg-transparent text-white/40 hover:text-white/60 hover:bg-white/5'"
                                class="px-8 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border border-transparent cursor-pointer">
                            Operatividad
                        </button>
                    </div>
                    <button (click)="descargarReporteInteligencia()" 
                            class="px-5 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                        <i class="pi pi-file-excel text-sm"></i> Exportar CSV
                    </button>
                </div>

                <!-- FILTROS PREMIUM PARA ESTADÍSTICAS -->
                <div class="flex flex-col md:flex-row items-center gap-4 bg-white/[0.03] p-4 rounded-2xl border border-white/5 mb-6">
                    <div class="flex-1 flex gap-4 w-full">
                        <div class="flex-1">
                            <label class="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest mb-1 block pl-2">Desde</label>
                            <input type="date" [(ngModel)]="filtroFechaInicioStats"
                                   class="w-full h-[42px] px-4 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                        </div>
                        <div class="flex-1">
                            <label class="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest mb-1 block pl-2">Hasta</label>
                            <input type="date" [(ngModel)]="filtroFechaFinStats"
                                   class="w-full h-[42px] px-4 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                        </div>
                    </div>
                    <div class="w-full md:w-64">
                        <label class="text-[9px] font-bold text-slate-500 dark:text-white/30 uppercase tracking-widest mb-1 block pl-2">Filtrar por Área</label>
                        <p-select [options]="listaAreasPlana" 
                                  [(ngModel)]="filtroAreaStats" (onChange)="aplicarFiltrosStats()"
                                  showClear="true"
                                  optionLabel="nombre" optionValue="idArea" placeholder="Todas las áreas" appendTo="body"
                                  styleClass="w-full h-[42px] flex items-center rounded-xl text-xs font-bold border-slate-200 dark:border-white/10 bg-white dark:bg-[#111827]"
                                  class="w-full block"></p-select>
                    </div>
                    <div class="flex items-end self-end gap-2">
                        <button (click)="buscarReporte()"
                                class="h-[42px] px-6 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-[11px] font-black uppercase tracking-wider shadow-lg shadow-emerald-600/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                            <i class="pi pi-search"></i> Visualizar
                        </button>
                        <button (click)="resetFiltrosStats()"
                                class="h-[42px] px-4 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[11px] font-black uppercase tracking-wider border border-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                            <i class="pi pi-refresh"></i>
                        </button>
                    </div>
                </div>

                <div *ngIf="loadingStats" class="py-32 text-center bg-white/[0.02] rounded-3xl border border-white/5 animate-pulse">
                    <i class="pi pi-spin pi-spinner text-5xl text-cyan-500/40 mb-6"></i>
                    <p class="text-white/40 font-bold uppercase tracking-[0.3em] text-[10px]">Analizando Big Data Municipal...</p>
                </div>
                
                <div *ngIf="!loadingStats && statsGlobal && activeStatsTab === 'ciudadanos'" class="animate-premium-entry space-y-6">
                    <!-- KPI GRID PRINCIPAL -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div class="bg-slate-50 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center text-center shadow-sm">
                            <span class="text-[9px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-2">Tickets Totales</span>
                            <span class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{{ statsGlobal.totalTurnosHoy || 0 }}</span>
                            <div class="mt-2 text-[8px] font-bold text-cyan-600 dark:text-cyan-400 uppercase">
                                {{ filtroFechaInicioStats && filtroFechaInicioStats === filtroFechaFinStats ? 'Día Específico' : (filtroFechaInicioStats || filtroFechaFinStats ? 'Rango' : 'Global') }}
                            </div>
                        </div>
                        <div class="bg-slate-50 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center text-center shadow-sm">
                            <span class="text-[9px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-2">T. Promedio</span>
                            <span class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{{ statsGlobal.promedioEsperaMinutos || 0 }}'</span>
                            <div class="mt-2 text-[8px] font-bold text-amber-600 dark:text-amber-400 uppercase">Minutos</div>
                        </div>
                        <div class="bg-slate-50 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center text-center shadow-sm">
                            <span class="text-[9px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-2">Tasa Anulación</span>
                            <span class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{{ statsGlobal.porcentajeCancelados || 0 }}%</span>
                            <div class="mt-2 text-[8px] font-bold text-rose-600 dark:text-red-400 uppercase">Global</div>
                        </div>
                        <div class="bg-slate-50 dark:bg-white/[0.03] p-5 rounded-2xl border border-slate-200 dark:border-white/5 flex flex-col items-center text-center shadow-sm">
                            <span class="text-[9px] font-bold text-slate-400 dark:text-white/30 uppercase tracking-widest mb-2">Nodos Activos</span>
                            <span class="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">{{ pantallas.length }}</span>
                            <div class="mt-2 text-[8px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">TVs ON</div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <!-- GRÁFICO DE BARRAS (DATOS REALES) -->
                        <div class="lg:col-span-2 bg-slate-50 dark:bg-white/[0.03] p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
                            <div class="flex justify-between items-center mb-6">
                                <h5 class="text-slate-600 dark:text-white/60 font-bold text-[10px] uppercase tracking-widest">Densidad de Afluencia {{ filtroFechaInicioStats || filtroFechaFinStats ? '(Rango)' : '(Global)' }}</h5>
                                <span *ngIf="peakTimeLabel !== '--:--'" class="text-[9px] text-cyan-600 dark:text-cyan-400 font-bold uppercase tracking-widest">Peak Time: {{ peakTimeLabel }}</span>
                            </div>
                            <div class="flex items-end justify-between gap-1 md:gap-2 h-40 pt-4 px-2 border-b border-slate-200 dark:border-white/5 pb-1 relative">
                                @for (h of densidadHoraria; track h.label) {
                                    <div class="flex-1 rounded-t-sm relative group transition-all duration-500"
                                         [ngClass]="h.isPeak && h.count > 0 ? 'bg-cyan-500 dark:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)] dark:shadow-[0_0_15px_rgba(34,211,238,0.4)] z-10' : 'bg-cyan-200/50 dark:bg-cyan-500/20 hover:bg-cyan-300/60 dark:hover:bg-cyan-500/40'"
                                         [style.height.%]="h.heightPercent || 2"
                                         [style.min-height]="'4px'">
                                        <div class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-slate-800 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold px-2 py-0.5 rounded shadow-lg transition-all z-20 pointer-events-none whitespace-nowrap">
                                            {{ h.count }} Tickets
                                        </div>
                                        <div class="absolute top-full mt-2 left-1/2 -translate-x-1/2 text-[8px] font-bold text-slate-400 dark:text-white/30">{{ h.label }}</div>
                                    </div>
                                }
                            </div>
                        </div>

                        <!-- DISTRIBUCIÓN POR ÁREA -->
                        <div class="bg-slate-50 dark:bg-white/[0.03] p-6 rounded-2xl border border-slate-200 dark:border-white/5 shadow-sm">
                            <h5 class="text-slate-600 dark:text-white/60 font-bold text-[10px] uppercase tracking-widest mb-6">Eficiencia por Unidad</h5>
                            <div class="space-y-4 max-h-[180px] overflow-y-auto custom-scrollbar pr-2">
                                @for (area of statsGlobal.areasStats; track area.areaNombre) {
                                    <div class="space-y-1">
                                        <div class="flex justify-between text-[9px] uppercase font-bold">
                                            <span class="text-slate-500 dark:text-white/40">{{ area.areaNombre }}</span>
                                            <span class="text-slate-800 dark:text-white">{{ area.total }}</span>
                                        </div>
                                        <div class="h-1.5 bg-slate-200 dark:bg-black/40 rounded-full overflow-hidden">
                                            <div class="h-full bg-cyan-500 rounded-full" 
                                                 [style.width.%]="(area.total / (statsGlobal.totalTurnosHoy || 1)) * 100"></div>
                                        </div>
                                    </div>
                                } @empty {
                                    <div class="text-center py-10 opacity-40 dark:opacity-20 text-[9px] font-bold uppercase tracking-widest text-slate-800 dark:text-white">Sin datos operativos</div>
                                }
                            </div>
                        </div>
                    </div>

                    <!-- FOOTER INTELIGENCIA -->
                    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-slate-50 dark:bg-white/[0.02] rounded-xl border border-slate-200 dark:border-white/5 text-[9px] font-bold uppercase tracking-widest text-slate-500 dark:text-white/40 shadow-sm">
                         <div class="flex items-center gap-2">
                             <i class="pi pi-check-circle text-emerald-500 dark:text-emerald-400"></i> Integridad de Datos OK
                         </div>
                         <div class="flex items-center gap-2">
                             <i class="pi pi-history text-cyan-600 dark:text-cyan-400"></i> Sync: Tiempo Real
                         </div>
                         <div class="flex items-center gap-2 text-right justify-end ml-auto col-span-2 text-slate-800 dark:text-white/40">
                             Actualizado: {{ hoy | date:'hh:mm:ss a' }}
                         </div>
                    </div>
                </div>

                <!-- VISTA: OPERATIVIDAD (COMMAND CENTER PRO) -->
                <div *ngIf="!loadingStats && activeStatsTab === 'operatividad'" class="animate-premium-entry space-y-6">
                    
                    <!-- HIGH-DENSITY KPI ROW -->
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div class="bg-cyan-50 dark:bg-cyan-950/20 p-6 rounded-[2rem] border border-cyan-200 dark:border-cyan-500/20 flex items-center justify-between group overflow-hidden shadow-sm">
                            <div class="flex flex-col">
                                <span class="text-[9px] font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-[0.3em] mb-1">Cuerpo de Atención</span>
                                <span class="text-4xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{{ usuariosSistema.length }} Módulos</span>
                            </div>
                            <div class="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 border border-cyan-500/20 shadow-glow shadow-cyan-400/10">
                                <i class="pi pi-users text-xl"></i>
                            </div>
                        </div>
                        <div class="bg-amber-50 dark:bg-amber-950/20 p-6 rounded-[2rem] border border-amber-200 dark:border-amber-500/20 flex items-center justify-between group overflow-hidden shadow-sm">
                            <div class="flex flex-col">
                                <span class="text-[9px] font-black text-amber-600 dark:text-amber-400 uppercase tracking-[0.3em] mb-1">Carga Operativa Promedio</span>
                                <span class="text-4xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{{ cargaOperativaPercent }}%</span>
                            </div>
                            <div class="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 border border-amber-500/20">
                                <i class="pi pi-chart-line text-xl"></i>
                            </div>
                        </div>
                        <div class="bg-emerald-50 dark:bg-emerald-950/20 p-6 rounded-[2rem] border border-emerald-200 dark:border-emerald-500/20 flex items-center justify-between group overflow-hidden shadow-sm">
                            <div class="flex flex-col">
                                <span class="text-[9px] font-black text-emerald-600 dark:text-emerald-400 uppercase tracking-[0.3em] mb-1">Integridad de Nodos</span>
                                <span class="text-4xl font-black text-slate-800 dark:text-white leading-none tracking-tighter">{{ pantallas.length > 0 ? 'ONLINE' : 'STANDBY' }}</span>
                            </div>
                            <div class="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/20">
                                <i class="pi pi-server text-xl"></i>
                            </div>
                        </div>
                    </div>

                    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        <!-- TIEMPOS DE ESPERA (ÚLTIMOS 40) -->
                        <div class="lg:col-span-1 bg-slate-50 dark:bg-white/[0.03] p-6 rounded-[2.5rem] border border-slate-200 dark:border-white/5 flex flex-col shadow-sm">
                            <h5 class="text-slate-500 dark:text-white/40 font-black text-[9px] uppercase tracking-[0.3em] mb-1">Tiempos de Espera</h5>
                            <span class="text-[8px] text-cyan-600 dark:text-cyan-500 font-bold uppercase tracking-widest mb-6">Últimos 40 Tickets Emitidos</span>
                            
                            <div class="grid grid-cols-5 gap-2 flex-grow">
                                @for (point of heatmapActividad; track $index) {
                                  <div class="aspect-square rounded-md transition-all duration-500 relative group cursor-help" 
                                       [class.bg-slate-200]="point.level === 0"
                                       [class.dark:bg-white/5]="point.level === 0"
                                       [class.bg-emerald-500/60]="point.level === 1"
                                       [class.bg-amber-500/60]="point.level === 2"
                                       [class.bg-rose-500/80]="point.level === 3"
                                       [class.shadow-[0_0_10px_rgba(244,63,94,0.4)]]="point.level === 3">
                                        <div *ngIf="point.level > 0" class="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 bg-white text-slate-900 text-[10px] font-bold px-3 py-1.5 rounded-lg shadow-xl transition-all z-50 pointer-events-none whitespace-nowrap">
                                            {{ point.tooltip }}
                                        </div>
                                  </div>
                                }
                            </div>
                            
                            <div class="mt-6 flex flex-col gap-2 border-t border-slate-200 dark:border-white/5 pt-4">
                                <div class="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">
                                    <div class="flex items-center gap-2"><div class="w-2 h-2 rounded-sm bg-emerald-500/60"></div> Óptimo (< 2m)</div>
                                    <div class="flex items-center gap-2"><div class="w-2 h-2 rounded-sm bg-amber-500/60"></div> Medio (< 10m)</div>
                                </div>
                                <div class="flex items-center justify-between text-[8px] font-black uppercase tracking-widest text-slate-500 dark:text-white/40">
                                    <div class="flex items-center gap-2"><div class="w-2 h-2 rounded-sm bg-rose-500/80 shadow-[0_0_5px_rgba(244,63,94,0.4)]"></div> Crítico (> 10m)</div>
                                    <div class="flex items-center gap-2"><div class="w-2 h-2 rounded-sm bg-slate-200 dark:bg-white/5"></div> Vacío</div>
                                </div>
                            </div>
                        </div>

                        <!-- TOP PERFORMERS (LEADERBOARD REAL) -->
                        <div class="lg:col-span-3 bg-slate-50 dark:bg-white/[0.03] p-8 rounded-[2.5rem] border border-slate-200 dark:border-white/10 relative overflow-hidden shadow-sm">
                            <div class="absolute right-0 top-0 p-8">
                                <i class="pi pi-id-card text-6xl text-slate-200 dark:text-white/5"></i>
                            </div>
                            <div class="flex items-center gap-4 mb-8">
                                <div class="w-1.5 h-6 bg-cyan-500 rounded-full"></div>
                                <h5 class="text-slate-800 dark:text-white font-black text-xs uppercase tracking-[0.2em]">Panel de Meritocracia y Productividad</h5>
                            </div>

                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[340px] overflow-y-auto custom-scrollbar pr-4">
                                @for (p of leaderboardPersonal; track p.nombre; let i = $index) {
                                    <div class="bg-white dark:bg-white/[0.02] hover:bg-slate-100 dark:hover:bg-white/[0.07] p-5 rounded-2xl border border-slate-200 dark:border-white/5 flex items-center justify-between transition-all group cursor-default shadow-sm dark:shadow-none">
                                        <div class="flex items-center gap-5">
                                            <div class="relative">
                                                <div class="w-12 h-12 rounded-2xl bg-cyan-600/10 flex items-center justify-center text-cyan-400 font-black border border-cyan-500/20">
                                                    {{ i + 1 }}
                                                </div>
                                                <div *ngIf="i < 3" class="absolute -top-2 -right-2 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-lg">
                                                    <i class="pi pi-star-fill text-[8px] text-white"></i>
                                                </div>
                                            </div>
                                            <div class="flex flex-col">
                                                <span class="text-slate-800 dark:text-white font-black text-sm tracking-tight mb-0.5 uppercase">{{ p.nombre }}</span>
                                                <span class="text-[9px] text-slate-500 dark:text-white/30 font-bold uppercase tracking-widest">{{ p.area }}</span>
                                            </div>
                                        </div>
                                        <div class="text-right">
                                            <span class="text-2xl font-black text-slate-800 dark:text-white block leading-none">{{ p.tickets }}</span>
                                            <span class="text-[8px] font-black text-cyan-600 dark:text-cyan-400 uppercase tracking-widest">Tickets OK</span>
                                        </div>
                                    </div>
                                } @empty {
                                    <div class="col-span-2 py-24 text-center text-slate-500/50 dark:opacity-20 italic font-black text-[10px] uppercase tracking-[0.5em]">Sincronizando Historial de Talentos...</div>
                                }
                            </div>
                        </div>
                    </div>

                    <!-- ACTIVITY FEED TICKER (LIVE) -->
                    <div class="bg-slate-100 dark:bg-black/40 p-4 rounded-xl border border-slate-200 dark:border-white/5 flex items-center gap-6 overflow-hidden shadow-sm">
                        <div class="bg-red-50 dark:bg-red-500/20 text-red-500 dark:text-red-400 px-3 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest border border-red-200 dark:border-red-500/30 animate-pulse">LIVE FEED</div>
                        <div class="flex gap-12 animate-marquee whitespace-nowrap">
                            @for (t of tickerAtenciones; track t.id) {
                                <div class="flex items-center gap-3 text-[9px] font-bold tracking-widest uppercase">
                                    <span class="text-cyan-600 dark:text-cyan-400">{{ t.codigoTicket }}</span>
                                    <span class="text-slate-400 dark:text-white/40">FINALIZADO POR</span>
                                    <span class="text-slate-800 dark:text-white">{{ t.funcionarioAsignado || 'SISTEMA' }}</span>
                                    <span class="w-1 h-1 bg-slate-300 dark:bg-white/10 rounded-full"></span>
                                </div>
                            }
                        </div>
                    </div>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: GESTIÓN DE TICKETS (AUDITORÍA) -->
        <p-dialog [visible]="showModalGestionTickets" (visibleChange)="showModalGestionTickets = $event" (onHide)="showModalGestionTickets = false" header="Auditoría Maestra" 
                  [modal]="true" styleClass="custom-dialog" [style]="{width: '1200px', height: '85vh'}" appendTo="body">
            <div class="pt-8">
                <div class="flex justify-between items-center mb-8 bg-white/[0.03] p-6 rounded-2xl border border-white/5 relative overflow-hidden group">
                    <div class="flex items-center gap-6">
                        <div class="w-14 h-14 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                            <i class="pi pi-ticket text-2xl"></i>
                        </div>
                        <div>
                            <h4 class="text-white font-bold text-lg tracking-tight uppercase leading-none mb-1">Maestro de Flujo</h4>
                            <p class="text-white/40 text-[10px] font-medium uppercase tracking-[0.2em] flex items-center gap-2">
                                <span class="relative flex h-2 w-2">
                                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                                    <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                                </span>
                                Últimos 50 movimientos
                            </p>
                        </div>
                    </div>
                    <button (click)="abrirModalGestionTickets()" class="w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-white/30 hover:text-white transition-all cursor-pointer"><i class="pi pi-sync"></i></button>
                </div>

                <!-- FILTROS PREMIUM PARA TICKETS -->
                <div class="flex flex-col md:flex-row items-center gap-4 bg-white/[0.03] p-4 rounded-2xl border border-white/5 mb-6">
                    <div class="flex-1 relative group w-full">
                        <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 text-sm z-20"></i>
                        <input pInputText type="text" [(ngModel)]="filtroNombreTicket" (keydown.enter)="buscarTicketsAuditoria()"
                               placeholder="Buscar ticket o ciudadano..." 
                               style="padding-left: 2.7rem !important;"
                               class="w-full pr-4 py-3 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 placeholder-slate-400 dark:placeholder-white/30 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                    </div>
                    <div class="w-full md:w-36">
                        <input type="date" [(ngModel)]="filtroFechaInicio" (change)="buscarTicketsAuditoria()"
                               title="Desde"
                               class="w-full px-4 py-3 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                    </div>
                    <div class="w-full md:w-36">
                        <input type="date" [(ngModel)]="filtroFechaFin" (change)="buscarTicketsAuditoria()"
                               title="Hasta"
                               class="w-full px-4 py-3 rounded-xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none" />
                    </div>
                    <div class="w-full md:w-44">
                        <p-select [options]="[{label: 'TODOS', value: ''}, {label: 'EN ESPERA', value: 'EN_ESPERA'}, {label: 'EN ATENCION', value: 'EN_ATENCION'}, {label: 'FINALIZADO', value: 'FINALIZADO'}, {label: 'CANCELADO', value: 'CANCELADO'}]" 
                                  [(ngModel)]="filtroEstadoTicket" (onChange)="buscarTicketsAuditoria()"
                                  optionLabel="label" optionValue="value" placeholder="Estado..." appendTo="body"
                                  class="w-full"></p-select>
                    </div>
                    <div class="flex items-center gap-2 w-full md:w-auto">
                        <button (click)="buscarTicketsAuditoria()" 
                                class="flex-1 md:flex-none px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-[11px] font-black uppercase tracking-wider shadow-lg shadow-emerald-500/30 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                            <i class="pi pi-search"></i> Buscar
                        </button>
                        <button (click)="resetearFiltrosTickets()" 
                                class="w-12 h-12 md:w-auto md:px-4 md:py-3 bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 rounded-xl text-[11px] font-black uppercase tracking-wider border border-emerald-500/20 transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95">
                            <i class="pi pi-refresh"></i> <span class="hidden md:inline">Reset</span>
                        </button>
                    </div>
                </div>

                <div class="space-y-4 max-h-[550px] overflow-y-auto px-4 custom-scrollbar">
                    @for (t of ticketsMasterPaginados; track t.id) {
                        <div class="group/tkt bg-white/[0.02] hover:bg-white/[0.05] p-5 rounded-2xl border border-white/5 flex flex-col md:flex-row items-center justify-between transition-all">
                            <div class="flex items-center gap-6">
                                <div class="flex flex-col items-center justify-center bg-black/30 w-24 h-16 rounded-xl border border-white/5 px-2">
                                    <span class="text-[8px] font-bold text-white/20 uppercase tracking-widest leading-none mb-1">TICKET</span>
                                    <span class="text-2xl font-black text-white tracking-tighter leading-none">{{ t.codigoTicket }}</span>
                                </div>
                                <div>
                                    <p class="font-bold text-white text-base tracking-tight leading-none mb-1 uppercase">
                                        {{ t.nombreCiudadano || 'ID No Proporcionado' }} 
                                        @if (t.dniCiudadano) {
                                            <span class="text-xs font-medium text-emerald-400/70 ml-2">DNI: {{ t.dniCiudadano }}</span>
                                        }
                                    </p>
                                    <p class="text-[9px] font-bold text-emerald-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-1">
                                        Oficina: {{ t.areaNombre }} 
                                        <span class="text-white/20">|</span>
                                        Funcionario: {{ t.funcionarioAsignado || 'Sin Asignar' }}
                                    </p>
                                    <p class="text-[10px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                        <i class="pi pi-calendar text-[10px]"></i> Fecha: {{ (t.fechaHoraCreacion || t.fechaCreacion) | date:'yyyy-MM-dd' }}
                                        <span class="text-white/20">|</span>
                                        <i class="pi pi-clock text-[10px]"></i> Hora: {{ (t.fechaHoraCreacion || t.fechaCreacion) | date:'hh:mm a' }}
                                    </p>
                                </div>
                            </div>
                            <div class="flex items-center gap-4 mt-6 md:mt-0 w-full md:w-auto">
                                <span class="px-4 py-1.5 rounded-lg text-[9px] font-bold border tracking-[0.1em] uppercase min-w-[110px] text-center" 
                                      [class.border-emerald-500/20]="t.estado === 'EN_ESPERA'" [class.text-emerald-400]="t.estado === 'EN_ESPERA'" [class.bg-emerald-500/5]="t.estado === 'EN_ESPERA'"
                                      [class.border-green-500/20]="t.estado === 'EN_ATENCION'" [class.text-green-400]="t.estado === 'EN_ATENCION'" [class.bg-green-500/5]="t.estado === 'EN_ATENCION'"
                                      [class.border-white/5]="t.estado === 'FINALIZADO'" [class.text-white/20]="t.estado === 'FINALIZADO'" [class.bg-white/2]="t.estado === 'FINALIZADO'">
                                    {{ t.estado }}
                                </span>
                                <div class="flex items-center gap-2">
                                    <button (click)="abrirModalEditarTicket(t)" class="w-10 h-10 rounded-lg bg-white/5 border border-white/10 text-white/30 hover:text-amber-400 transition-all cursor-pointer"><i class="pi pi-pencil"></i></button>
                                    <button (click)="cancelarTicketAdmin(t)" class="w-10 h-10 rounded-lg bg-white/5 border border-white/10 text-white/30 hover:text-red-500 transition-all cursor-pointer"><i class="pi pi-trash"></i></button>
                                </div>
                            </div>
                        </div>
                    }
                </div>

                <!-- PAGINACIÓN PREMIUM -->
                <div class="flex justify-between items-center mt-6 p-4 bg-white/[0.03] rounded-2xl border border-white/5">
                    <button (click)="cambiarPaginaTickets(-1)" [disabled]="paginaActualTicket === 0" 
                            class="px-4 py-2 text-[10px] bg-white/5 text-white/50 border border-white/10 hover:text-white rounded-xl transition-all font-black uppercase tracking-widest cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                        <i class="pi pi-chevron-left mr-1"></i> Anterior
                    </button>
                    <span class="text-[10px] font-black uppercase tracking-[0.2em] text-white/40">
                        Página <span class="text-emerald-400">{{ paginaActualTicket + 1 }}</span> de <span class="text-emerald-400">{{ totalPaginasTickets || 1 }}</span>
                    </span>
                    <button (click)="cambiarPaginaTickets(1)" [disabled]="paginaActualTicket + 1 >= totalPaginasTickets"
                            class="px-4 py-2 text-[10px] bg-white/5 text-white/50 border border-white/10 hover:text-white rounded-xl transition-all font-black uppercase tracking-widest cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed">
                        Siguiente <i class="pi pi-chevron-right ml-1"></i>
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- SUB-MODAL: EDITAR TICKET -->
        <p-dialog [visible]="showModalEditarTicket" (visibleChange)="showModalEditarTicket = $event" (onHide)="showModalEditarTicket = false" header="Corregir Registro" 
                  [modal]="true" styleClass="custom-dialog" [baseZIndex]="10000" [style]="{width: '550px'}" appendTo="body">
            <div class="space-y-5 pt-6 px-1">
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Identidad del Ciudadano</label>
                    <input pInputText [(ngModel)]="ticketEdicion.nombreCiudadano" placeholder="Nombre completo" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">DNI / Documento</label>
                    <input pInputText [(ngModel)]="ticketEdicion.dniCiudadano" placeholder="8 dígitos" class="w-full" />
                </div>
                <div class="flex flex-col gap-2">
                    <label class="text-[10px] font-bold text-white/40 uppercase tracking-[0.2em] pl-2">Reubicación de Unidad</label>
                    <p-select [options]="listaAreasPlana" [(ngModel)]="ticketEdicion.areaId" appendTo="body"
                              optionLabel="nombre" optionValue="idArea" class="w-full" placeholder="Seleccione Área..."></p-select>
                </div>
                <div class="flex justify-end gap-4 mt-6 bg-white/[0.03] p-4 rounded-xl border border-white/5">
                    <button (click)="showModalEditarTicket = false" class="px-8 py-3 bg-transparent text-white/40 hover:text-white font-bold text-[10px] tracking-widest transition-all cursor-pointer border-none uppercase">DESCARTAR</button>
                    <button [disabled]="saving" (click)="guardarCambiosTicket()"
                            class="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-[10px] tracking-[0.15em] transition-all cursor-pointer border-none shadow-lg active:scale-95">
                        {{ saving ? '...' : 'GUARDAR' }}
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL: GESTIÓN DE CAMPAÑAS MULTIMEDIA -->
        <p-dialog [visible]="showModalCampanas" (visibleChange)="showModalCampanas = $event" (onHide)="showModalCampanas = false" header="Centro de Medios y Campañas" 
                  [modal]="true" styleClass="custom-dialog" [style]="{width: '95vw', height: '90vh'}" [contentStyle]="{'max-height': '80vh', 'overflow': 'hidden', 'display': 'flex', 'flex-direction': 'column'}" appendTo="body">
            
            <!-- TOGGLE FORMULARIO -->
            <div class="pt-4 pb-2 flex-shrink-0">
                <button (click)="toggleCampanaForm()" class="w-full flex items-center justify-between px-6 py-3.5 bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.06] border border-slate-200 dark:border-white/5 rounded-2xl transition-all cursor-pointer group">
                    <div class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 dark:text-emerald-400 border border-emerald-500/20">
                            <i class="pi pi-cloud-upload text-sm"></i>
                        </div>
                        <div class="text-left">
                            <span class="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-[0.2em] block leading-none">Nueva Campaña Institucional</span>
                            <span class="text-[8px] text-slate-400 dark:text-white/30 uppercase tracking-widest">{{ showCampanaForm ? 'Formulario visible' : 'Clic para expandir' }}</span>
                        </div>
                    </div>
                    <i class="pi text-slate-400 dark:text-white/30 text-xs transition-transform duration-300" [ngClass]="showCampanaForm ? 'pi-chevron-up' : 'pi-chevron-down'"></i>
                </button>
            </div>

            <!-- CONTENIDO SCROLLABLE -->
            <div class="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-1 pb-4">

                <!-- FORMULARIO DE CARGA (colapsable) -->
                <div *ngIf="showCampanaForm" class="bg-slate-50 dark:bg-white/[0.03] p-6 md:p-8 rounded-[2rem] border border-slate-200 dark:border-white/5 mb-6 animate-premium-entry">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div class="space-y-4">
                            <input pInputText [(ngModel)]="campanaForm.titulo" placeholder="Título de la Campaña (ej. Vacunación 2026)" maxlength="100" class="w-full !bg-white dark:!bg-black/20 !border-slate-300 dark:!border-white/10 !text-slate-800 dark:!text-white placeholder:text-slate-400 dark:placeholder:text-white/30" />
                            <input pInputText [(ngModel)]="campanaForm.subtitulo" placeholder="Subtítulo o descripción corta" maxlength="200" class="w-full !bg-white dark:!bg-black/20 !border-slate-300 dark:!border-white/10 !text-slate-800 dark:!text-white placeholder:text-slate-400 dark:placeholder:text-white/30" />
                            
                            <div class="flex gap-2 p-1 bg-slate-100 dark:bg-white/10 rounded-xl">
                                <button type="button" (click)="setUploadType('file')" [class.bg-emerald-600]="uploadType === 'file'" [class.text-white]="uploadType === 'file'" [class.text-slate-600]="uploadType !== 'file'" [class.dark:text-white]="true" class="flex-1 py-3 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all border-none cursor-pointer hover:bg-white dark:hover:bg-white/5 shadow-sm active:scale-95">Archivo Local</button>
                                <button type="button" (click)="setUploadType('url')" [class.bg-emerald-600]="uploadType === 'url'" [class.text-white]="uploadType === 'url'" [class.text-slate-600]="uploadType !== 'url'" [class.dark:text-white]="true" class="flex-1 py-3 rounded-lg font-black text-[10px] uppercase tracking-widest transition-all border-none cursor-pointer hover:bg-white dark:hover:bg-white/5 shadow-sm active:scale-95">Link / YouTube</button>
                            </div>

                            <div class="flex gap-2">
                                <p-select [options]="[{label:'Video', value:'video'}, {label:'Imagen', value:'image'}]" 
                                         [(ngModel)]="campanaForm.tipo" optionLabel="label" optionValue="value" class="flex-1"></p-select>
                                <div class="w-1/3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 flex items-center gap-2">
                                    <i class="pi pi-clock text-emerald-500 dark:text-emerald-400 text-xs"></i>
                                    <input type="number" [(ngModel)]="campanaForm.duracion" placeholder="Seg" class="bg-transparent border-none text-slate-800 dark:text-white text-xs font-bold w-12 outline-none placeholder:text-slate-400 dark:placeholder:text-white/30" title="Duración en segundos" />
                                    <span class="text-[10px] font-black text-emerald-500 dark:text-emerald-400 whitespace-nowrap ml-auto bg-emerald-500/10 px-2 py-0.5 rounded">
                                        {{ getFormattedDuration() }}
                                    </span>
                                </div>
                            </div>

                            <!-- TARGETING SECTOR -->
                            <div class="bg-white dark:bg-white/5 p-4 rounded-2xl border border-slate-200 dark:border-white/5 space-y-3">
                                <div class="flex items-center justify-between text-[10px] font-bold text-slate-500 dark:text-white/60 uppercase tracking-widest">
                                    <span>Alcance de la Campaña</span>
                                    <span class="text-[8px] text-emerald-500 dark:text-emerald-400 font-bold" *ngIf="selectedPantallas && selectedPantallas.length > 0">
                                        <i class="pi pi-check-circle mr-1"></i>{{ selectedPantallas.length }} TV(s) seleccionada(s)
                                    </span>
                                    <span class="text-[8px] text-emerald-500 dark:text-emerald-400 font-bold flex items-center gap-1" *ngIf="!selectedPantallas || selectedPantallas.length === 0">
                                        <i class="pi pi-globe"></i>TODAS las pantallas
                                    </span>
                                </div>
                                <div *ngIf="pantallasDisponibles.length > 0; else noPantallasMsg">
                                    <p-multiselect [options]="pantallasDisponibles" 
                                                  [(ngModel)]="selectedPantallas" 
                                                  optionLabel="label" 
                                                  optionValue="value"
                                                  placeholder="Dejar vacío = Mostrar en TODAS las TVs" 
                                                  display="chip"
                                                  appendTo="body"
                                                  [style]="{'z-index': '99999'}"
                                                  styleClass="w-full"></p-multiselect>
                                </div>
                                <ng-template #noPantallasMsg>
                                    <div class="flex items-center gap-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                                        <i class="pi pi-info-circle text-emerald-500 dark:text-emerald-400 text-xs"></i>
                                        <p class="text-[9px] text-emerald-700 dark:text-emerald-300/70 font-medium">No hay pantallas TV registradas. La campaña se creará en modo global y se mostrará en todas las TVs que agregues después.</p>
                                    </div>
                                </ng-template>
                                <div class="text-[8px] text-slate-400 dark:text-white/30 uppercase tracking-widest flex items-center gap-1">
                                    <i class="pi pi-info-circle"></i>
                                    <span>Sin selección = global (aparece en TODAS las pantallas)</span>
                                </div>
                            </div>
                        </div>
                        <div class="flex flex-col gap-4">
                            <!-- FILE UPLOAD ZONE -->
                            <div *ngIf="uploadType === 'file'"
                                 class="flex-grow border-2 border-dashed border-slate-300 dark:border-white/10 bg-white/50 dark:bg-transparent rounded-2xl flex flex-col items-center justify-center p-6 hover:border-emerald-500/50 transition-all group cursor-pointer relative"
                                 (click)="fileInput.click()">
                                <input #fileInput type="file" class="hidden" (change)="onFileSelected($event)" accept="video/*,image/*" />
                                <i class="pi pi-file-import text-4xl text-slate-400 dark:text-white/20 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 mb-3 transition-colors"></i>
                                <p class="text-[10px] font-black text-slate-600 dark:text-white/40 uppercase tracking-widest text-center">{{ selectedFile ? selectedFile.name : 'SELECCIONAR ARCHIVO (MP4, JPG, PNG)' }}</p>
                            </div>

                            <!-- URL INPUT ZONE -->
                            <div *ngIf="uploadType === 'url'" class="flex-grow flex flex-col justify-center gap-2">
                                <label class="text-[9px] font-black text-slate-500 dark:text-white/40 uppercase tracking-widest mb-1 ml-2">URL del Video o YouTube</label>
                                <div class="relative">
                                    <input pInputText [(ngModel)]="campanaForm.url" placeholder="https://www.youtube.com/watch?v=..." class="w-full pr-10 !bg-white dark:!bg-black/20 !border-slate-300 dark:!border-white/10 !text-slate-800 dark:!text-white placeholder:text-slate-400 dark:placeholder:text-white/30" />
                                    <div class="absolute right-3 top-1/2 -translate-y-1/2">
                                        <i *ngIf="campanaForm.url && getYoutubeId(campanaForm.url)" class="pi pi-check-circle text-emerald-500 animate-pulse" pTooltip="YouTube detectado correctamente"></i>
                                        <i *ngIf="campanaForm.url && campanaForm.url.includes('youtube') && !getYoutubeId(campanaForm.url)" class="pi pi-exclamation-triangle text-amber-500" pTooltip="Formato de YouTube no reconocido"></i>
                                    </div>
                                </div>
                                <div *ngIf="campanaForm.url && getYoutubeId(campanaForm.url)" class="px-3 py-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                                    <p class="text-[8px] font-black text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                                        <i class="pi pi-youtube"></i> ID Detectado: {{ getYoutubeId(campanaForm.url) }}
                                    </p>
                                </div>
                            </div>

                             <div class="relative w-full h-16 rounded-2xl overflow-hidden shadow-2xl transition-all active:scale-95">
                                <!-- FONDO DE PROGRESO DINÁMICO -->
                                <div *ngIf="saving" 
                                     class="absolute inset-y-0 left-0 bg-gradient-to-r from-emerald-600 to-teal-600 transition-all duration-500 z-0"
                                     [style.width.%]="uploadProgress || 2">
                                     <div class="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.1)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.1)_50%,rgba(255,255,255,0.1)_75%,transparent_75%,transparent)] bg-[length:30px_30px] animate-[marquee_2s_linear_infinite]"></div>
                                </div>
                                
                                <!-- BOTÓN / INDICADOR -->
                                <button [disabled]="saving" (click)="guardarCampana()"
                                        class="absolute inset-0 w-full h-full border-none cursor-pointer flex flex-col items-center justify-center z-10 transition-colors"
                                        [class.bg-emerald-600]="!saving"
                                        [class.bg-black/40]="saving">
                                    
                                    <div class="flex items-center gap-3">
                                        <i *ngIf="saving" class="pi pi-spin pi-spinner text-lg"></i>
                                        <i *ngIf="!saving" class="pi pi-send text-lg"></i>
                                        <span class="text-white font-black text-xs tracking-[0.3em] uppercase">
                                            @if (saving) {
                                                {{ uploadProgress > 0 ? 'SUBIENDO ' + uploadProgress + '%' : 'INICIANDO CARGA...' }}
                                            } @else {
                                                PUBLICAR CAMPAÑA
                                            }
                                        </span>
                                    </div>
                                    <p *ngIf="saving" class="text-[8px] text-emerald-100 dark:text-white/50 font-bold uppercase tracking-widest mt-1">No cierre esta ventana</p>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- ENCABEZADO DE LISTA + GUARDAR ORDEN -->
                <div class="flex items-center justify-between mb-4">
                    <div class="flex items-center gap-3">
                        <div class="w-1 h-6 bg-emerald-500 rounded-full"></div>
                        <h5 class="text-slate-800 dark:text-white font-black text-xs uppercase tracking-[0.2em]">
                            Campañas Existentes <span class="text-emerald-500 dark:text-emerald-400">({{ campanasList.length }})</span>
                        </h5>
                    </div>
                    <button *ngIf="ordenHaCambiado" (click)="guardarOrdenCampanas()" class="px-5 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold text-[9px] tracking-[0.2em] transition-all cursor-pointer border-none shadow-lg active:scale-95 uppercase flex items-center gap-2">
                        <i class="pi pi-check-circle"></i> Guardar Orden
                    </button>
                </div>

                <!-- GRILLA DE CAMPAÑAS -->
                <div #campanaScrollContainer class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                    @for (camp of campanasList; track camp.id; let i = $index) {
                        <div draggable="true"
                             (dragstart)="onDragStart($event, i)"
                             (dragover)="onDragOver($event, i)"
                             (drop)="onDrop($event, i)"
                             [class.border-cyan-400]="ordenHaCambiado"
                             class="bg-white dark:bg-white/5 rounded-3xl overflow-hidden border border-slate-200 dark:border-white/5 group hover:border-emerald-500/30 transition-all shadow-md dark:shadow-none cursor-grab active:cursor-grabbing">
                            <div class="absolute top-3 left-3 z-10 flex items-center gap-2">
                                <span class="bg-black/50 backdrop-blur-sm text-white/80 text-[9px] font-black px-2.5 py-1 rounded-full border border-white/10">{{ i + 1 }}</span>
                                <i class="pi pi-bars text-white/40 text-sm"></i>
                            </div>
                            <div class="aspect-video relative bg-slate-100 dark:bg-black/40">
                                <img *ngIf="camp.tipo === 'image'" [src]="camp.url" class="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                                <div *ngIf="camp.tipo === 'video'" class="w-full h-full flex items-center justify-center">
                                    <i class="pi pi-video text-3xl text-slate-300 dark:text-white/20"></i>
                                </div>
                                <div class="absolute top-3 right-3 flex gap-2">
                                    <p-tag *ngIf="camp.isGlobal" value="Global" severity="success"></p-tag>
                                    <p-tag *ngIf="!camp.isGlobal" [value]="obtenerNombresPantallas(camp.pantallas)" severity="warn"></p-tag>
                                    <button (click)="cambiarEstadoCampana(camp)" 
                                            [class]="camp.activo ? 'bg-emerald-500/20 text-emerald-500 hover:bg-emerald-500' : 'bg-slate-500/20 text-slate-500 hover:bg-slate-500 dark:text-slate-400 dark:hover:bg-slate-600'" 
                                            class="w-8 h-8 rounded-full flex items-center justify-center hover:text-white transition-all border-none cursor-pointer" 
                                            [pTooltip]="camp.activo ? 'Ocultar en TV' : 'Mostrar en TV'" tooltipPosition="top">
                                        <i class="pi" [ngClass]="camp.activo ? 'pi-eye' : 'pi-eye-slash'"></i>
                                    </button>
                                    <button (click)="eliminarCampana(camp.id)" class="w-8 h-8 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border-none cursor-pointer">
                                        <i class="pi pi-trash text-xs"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="p-4">
                                <h6 class="text-slate-800 dark:text-white font-bold text-sm truncate uppercase tracking-tighter">{{ camp.titulo }}</h6>
                                <p class="text-slate-500 dark:text-white/40 text-[10px] truncate uppercase tracking-widest mt-1">{{ camp.subtitulo }}</p>
                                <!-- DEBUG INFO -->
                                <p class="text-[8px] text-red-500 mt-1 break-all">URL DB: {{ camp.url || 'VACIO' }}</p>

                                <!-- BOTÓN DE PROYECCIÓN DIRECTA -->
                                <div class="mt-6 pt-4 border-t border-slate-100 dark:border-white/5 flex gap-2">
                                    <button (click)="proyectarMonitor(camp.id)" 
                                            class="flex-1 flex items-center justify-center gap-2 py-3 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-500 hover:text-white rounded-xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border border-emerald-500/20 cursor-pointer group/cast shadow-lg shadow-emerald-500/5">
                                        <i class="pi pi-desktop group-hover/cast:animate-pulse"></i> Lanzar a mi Ventanilla
                                    </button>
                                </div>
                            </div>
                        </div>
                    } @empty {
                        <div class="col-span-full py-20 text-center opacity-40 dark:opacity-20 text-slate-400 dark:text-white">
                            <i class="pi pi-images text-5xl mb-4"></i>
                            <p class="text-[10px] font-black uppercase tracking-[0.3em]">No hay campañas configuradas</p>
                        </div>
                    }
                </div>
                
                <!-- INFO BOX -->
                <div class="mt-6 p-5 bg-amber-50 dark:bg-amber-500/5 border border-amber-200 dark:border-amber-500/20 rounded-2xl flex items-center justify-between flex-shrink-0">
                    <div class="flex items-center gap-4">
                        <div class="w-10 h-10 rounded-full bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-amber-600 dark:text-amber-400 flex-shrink-0">
                            <i class="pi pi-info-circle"></i>
                        </div>
                        <p class="text-[10px] text-amber-700 dark:text-amber-200/60 font-medium uppercase tracking-widest max-w-md">
                            La proyección directa forzará este contenido en tu monitor asignado (Ventanilla {{ user?.ventanilla }}).
                        </p>
                    </div>
                    <button (click)="liberarMonitor()" class="px-5 py-2.5 bg-white dark:bg-white/5 hover:bg-slate-50 dark:hover:bg-white/10 text-slate-700 dark:text-white font-black text-[9px] uppercase tracking-widest rounded-xl border border-slate-200 dark:border-white/10 cursor-pointer transition-all shadow-sm flex-shrink-0 whitespace-nowrap">
                        Restaurar Rotación
                    </button>
                </div>
            </div>
        </p-dialog>

        <!-- MODAL SELECTOR DE TV (CUANDO HAY MÁS DE UNA) -->
        <p-dialog [visible]="showModalSelectorTv" (visibleChange)="showModalSelectorTv = $event" (onHide)="showModalSelectorTv = false"
                  [modal]="true" 
                  [draggable]="false" 
                  [resizable]="false"
                  styleClass="custom-dialog"
                  header="Seleccionar Pantalla a Visualizar">
            <div class="p-6">
                <p class="text-white/60 text-[10px] font-bold uppercase tracking-widest mb-6">Se han detectado múltiples pantallas vinculadas a su área. Seleccione una para abrirla en una nueva pestaña:</p>
                
                <div class="grid grid-cols-1 gap-3">
                    @for (p of misPantallasAsignadas; track p.id) {
                        <button (click)="abrirDisplay(p.id)" 
                                class="w-full flex items-center justify-between p-4 bg-white/5 hover:bg-emerald-600/20 border border-white/10 hover:border-emerald-500/50 rounded-2xl transition-all group cursor-pointer">
                            <div class="flex items-center gap-4">
                                <div class="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                                    <i class="pi pi-desktop"></i>
                                </div>
                                <div class="text-left">
                                    <h4 class="text-white font-bold text-xs uppercase tracking-tighter">{{ p.nombre }}</h4>
                                    <p class="text-white/40 text-[9px] uppercase tracking-widest">{{ p.ubicacion || 'Ubicación no especificada' }}</p>
                                </div>
                            </div>
                            <i class="pi pi-chevron-right text-white/20 group-hover:text-emerald-500 transition-colors"></i>
                        </button>
                    }
                </div>
            </div>
        </p-dialog>


        <p-dialog [visible]="showModalReporteAtenciones" (visibleChange)="showModalReporteAtenciones = $event" (onHide)="showModalReporteAtenciones = false"
                  [modal]="true" 
                  [header]="'Productividad - ' + (areaNombre || '')" 
                  [style]="{width: '95vw', maxWidth: '1400px', height: '90vh'}"
                  [contentStyle]="{'max-height': '80vh'}"
                  position="top"
                  [baseZIndex]="99999"
                  styleClass="premium-dialog"
                  [draggable]="false"
                  [resizable]="false"
                  appendTo="body">
            
            <div class="relative">
                <!-- Efecto de Fondo -->
                <div class="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full -mr-32 -mt-32"></div>
                
                <div class="flex items-center justify-between mb-6 relative z-10">
                    <div>
                        <h2 class="text-xl md:text-2xl font-black text-white tracking-tighter uppercase mb-1">Mis Atenciones</h2>
                        <p class="text-[9px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-[0.3em] opacity-80">Sesión Actual - {{ hoy | date:'fullDate' }}</p>
                    </div>
                    <div class="px-4 py-2 bg-white/5 rounded-2xl border border-white/10 text-center">
                        <span class="block text-[8px] text-white/40 uppercase font-black mb-1">Total</span>
                        <span class="text-lg md:text-xl font-black text-emerald-400">{{ reporteAtencionesFiltradas.length }}</span>
                    </div>
                </div>

                <!-- Buscador de Atenciones Premium + Filtro de Fechas -->
                <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 relative z-10">
                    <div class="flex-1 max-w-md relative group">
                        <i class="pi pi-search absolute left-5 top-1/2 -translate-y-1/2 text-emerald-400 text-sm transition-colors group-focus-within:text-emerald-400 z-20"></i>
                        <input pInputText type="text" (input)="dt.filterGlobal($any($event.target).value, 'contains')" 
                               placeholder="Buscar por ticket, DNI o ciudadano..." 
                               style="padding-left: 3.5rem !important;"
                               class="w-full pr-4 py-3 rounded-2xl text-xs font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 placeholder-slate-400 dark:placeholder-white/30 focus:border-emerald-500/40 dark:focus:border-emerald-500/40 focus:bg-slate-50 dark:focus:bg-white/[0.07] transition-all outline-none shadow-inner" />
                    </div>

                    <!-- Filtro de Rango de Fechas -->
                    <div class="flex items-center gap-2 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 p-2 rounded-2xl">
                        <div class="flex items-center gap-2">
                            <span class="text-[8px] font-black uppercase text-slate-500 dark:text-white/40 tracking-wider">Inicio:</span>
                            <input type="date" [(ngModel)]="fechaInicioReporte" (change)="cargarReporteAtenciones()" 
                                   class="px-2 py-2 rounded-xl text-[10px] font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 outline-none" />
                        </div>
                        <div class="flex items-center gap-2">
                            <span class="text-[8px] font-black uppercase text-slate-500 dark:text-white/40 tracking-wider">Fin:</span>
                            <input type="date" [(ngModel)]="fechaFinReporte" (change)="cargarReporteAtenciones()" 
                                   class="px-2 py-2 rounded-xl text-[10px] font-bold bg-white dark:bg-[#111827] text-slate-800 dark:text-white border border-slate-200 dark:border-white/10 outline-none" />
                        </div>
                        <button (click)="resetearFiltrosReporte(dt)" 
                                class="px-3 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-xl text-[10px] font-bold uppercase tracking-wider border border-emerald-500/20 transition-all cursor-pointer">
                            <i class="pi pi-refresh"></i>
                        </button>
                    </div>

                    <div class="flex items-center gap-3">
                        <span class="text-[10px] text-white/40 font-black uppercase tracking-widest bg-white/5 px-3 py-1.5 rounded-xl border border-white/5 flex items-center gap-2">
                            <i class="pi pi-filter text-emerald-400"></i> Filtrando en Tiempo Real
                        </span>
                    </div>
                </div>

                <div class="glass-panel rounded-[1.5rem] border border-white/5 overflow-hidden shadow-2xl relative z-10">
                    <p-table #dt [value]="reporteAtencionesFiltradas" 
                             [paginator]="true" [rows]="8" 
                             styleClass="p-datatable-sm custom-report-table"
                             [responsiveLayout]="'scroll'"
                             [rowsPerPageOptions]="[8,15,30]"
                             [globalFilterFields]="['codigoTicket', 'dni', 'nombreCompleto']">
                        <ng-template pTemplate="header">
                            <tr>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest">
                                    <i class="pi pi-ticket mr-1.5 text-emerald-400"></i> N° Ticket
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest text-center">
                                    <i class="pi pi-id-card mr-1.5 text-emerald-400"></i> Identificación
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest">
                                    <i class="pi pi-user mr-1.5 text-emerald-400"></i> Ciudadano
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest text-center">
                                    <i class="pi pi-calendar mr-1.5 text-emerald-400"></i> Registro
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest text-center">
                                    <i class="pi pi-clock mr-1.5 text-emerald-400"></i> Inicio
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest text-center">
                                    <i class="pi pi-stopwatch mr-1.5 text-emerald-400"></i> Fin
                                </th>
                                <th class="p-4 text-[10px] uppercase font-black tracking-widest text-right">
                                    <i class="pi pi-hourglass mr-1.5 text-emerald-400"></i> Duración
                                </th>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="body" let-row>
                            <tr class="hover:!bg-emerald-500/5 transition-all duration-300 group border-b border-slate-100 dark:border-white/5 cursor-default select-none bg-white dark:bg-[#111827]">
                                <td class="p-4">
                                    <div class="flex items-center gap-3">
                                        <div class="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#10b981] animate-pulse"></div>
                                        <span class="text-sm font-black text-slate-800 dark:text-white group-hover:text-emerald-400 transition-colors">{{ row.codigoTicket }}</span>
                                    </div>
                                </td>
                                <td class="p-4 text-[11px] text-slate-600 dark:text-white/70 font-black text-center tracking-wider group-hover:text-emerald-300 transition-colors">{{ row.dni }}</td>
                                <td class="p-4">
                                    <span class="text-[11px] font-black uppercase text-slate-800 dark:text-white tracking-tight group-hover:text-emerald-300 transition-colors">{{ row.nombreCompleto }}</span>
                                </td>
                                <td class="p-4 text-[11px] text-slate-500 dark:text-white/60 font-black text-center group-hover:text-slate-800 dark:group-hover:text-white transition-colors">{{ row.fechaSolicitud | date:'HH:mm:ss' }}</td>
                                <td class="p-4 text-[11px] text-slate-500 dark:text-white/60 font-black text-center group-hover:text-slate-800 dark:group-hover:text-white transition-colors">{{ row.fechaAtencionInicio | date:'HH:mm:ss' }}</td>
                                <td class="p-4 text-[11px] text-slate-500 dark:text-white/60 font-black text-center group-hover:text-slate-800 dark:group-hover:text-white transition-colors">{{ row.fechaFinalizacion | date:'HH:mm:ss' }}</td>
                                <td class="p-4 text-right">
                                    <span class="inline-block px-3.5 py-1.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl text-[10px] font-black border border-emerald-500/20 group-hover:border-emerald-400 group-hover:bg-emerald-500/20 group-hover:scale-105 transition-all duration-300">
                                        {{ row.tiempoAtencion }}
                                    </span>
                                </td>
                            </tr>
                        </ng-template>
                        <ng-template pTemplate="emptymessage">
                            <tr class="bg-white dark:bg-[#111827]">
                                <td colspan="7" class="text-center py-20 text-slate-400 dark:text-white/20 uppercase font-black text-[9px] tracking-[0.3em] border-b border-slate-100 dark:border-white/5">
                                    Sin actividad registrada hoy o ningún resultado encontrado
                                </td>
                            </tr>
                        </ng-template>
                    </p-table>
                </div>
            </div>
            
            <ng-template pTemplate="footer">
                <div class="flex justify-end pt-2">
                    <button (click)="showModalReporteAtenciones = false" 
                            class="px-8 py-3 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-xl border border-emerald-500/20 cursor-pointer transition-all active:scale-95">
                        Cerrar Registro
                    </button>
                </div>
            </ng-template>
        </p-dialog>

        <!-- MODAL: CONFIGURACIÓN DE EMPRESA -->
        <p-dialog [visible]="showModalEmpresa" (visibleChange)="showModalEmpresa = $event" (onHide)="showModalEmpresa = false" header="Configuración de la Empresa" 
                  [modal]="true" [style]="{width: '750px'}" styleClass="premium-dialog" appendTo="body">
            <div class="flex flex-col gap-6 p-2">
                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1">
                        <label class="text-[9px] font-black text-white/40 uppercase tracking-widest ml-2 mb-1">RUC de la Empresa</label>
                        <input pInputText [(ngModel)]="empresaForm.ruc" placeholder="20XXXXXXXXX" maxlength="11" class="full-field p-3 text-white rounded-xl" />
                    </div>
                    <div class="flex flex-col gap-1">
                        <label class="text-[9px] font-black text-white/40 uppercase tracking-widest ml-2 mb-1">Razón Social</label>
                        <input pInputText [(ngModel)]="empresaForm.razonSocial" placeholder="Municipalidad / Empresa S.A.C." maxlength="250" class="full-field p-3 text-white rounded-xl" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <div class="flex flex-col gap-1">
                        <label class="text-[9px] font-black text-white/40 uppercase tracking-widest ml-2 mb-1">Dirección Fiscal / Sede</label>
                        <input pInputText [(ngModel)]="empresaForm.direccion" placeholder="Av. Principal Nro. 123" maxlength="500" class="full-field p-3 text-white rounded-xl" />
                    </div>
                    <div class="flex flex-col gap-1">
                        <label class="text-[9px] font-black text-white/40 uppercase tracking-widest ml-2 mb-1">WhatsApp Soporte (Ej: 51999...)</label>
                        <input pInputText [(ngModel)]="empresaForm.telefonoSoporte" placeholder="Código de país + Número" maxlength="20" class="full-field p-3 text-white rounded-xl" />
                    </div>
                </div>

                <div class="grid grid-cols-2 gap-4 mt-2">
                    <!-- LOGO -->
                    <div class="empresa-logo-box bg-white/5 p-4 rounded-3xl border border-white/5 flex flex-col items-center justify-between min-h-[180px]">
                        <div class="text-center w-full">
                            <label class="text-[9px] font-black text-cyan-400 uppercase tracking-widest mb-3 block">Logo de Empresa</label>
                            <input type="file" (change)="onFileChange($event, 'logo')" accept="image/*" class="hidden" #logoInput />
                            <button (click)="logoInput.click()" type="button" class="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl cursor-pointer border border-white/10 w-full mb-1">
                                <i class="pi pi-upload mr-2"></i> Subir Logo
                            </button>
                            <div class="text-[8px] text-white/50 truncate max-w-[120px] mx-auto mb-2" [title]="empresaForm.logoFileName || ''">
                                {{ empresaForm.logoFileName ? 'Nuevo: ' + empresaForm.logoFileName : (empresaForm.logo ? 'Logo actual guardado' : 'Ningún archivo') }}
                            </div>
                        </div>
                        <div *ngIf="empresaForm.logo" class="empresa-logo-preview w-20 h-20 bg-slate-800 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden p-1">
                            <img [src]="empresaForm.logo" alt="Logo" class="w-full h-full object-contain" />
                        </div>
                        <div *ngIf="!empresaForm.logo" class="empresa-logo-empty text-[8px] text-white/20 uppercase tracking-widest">Sin logo cargado</div>
                    </div>

                    <!-- LOGOTIPO -->
                    <div class="empresa-logo-box bg-white/5 p-4 rounded-3xl border border-white/5 flex flex-col items-center justify-between min-h-[180px]">
                        <div class="text-center w-full">
                            <label class="text-[9px] font-black text-teal-400 uppercase tracking-widest mb-3 block">Logotipo Horizontal</label>
                            <input type="file" (change)="onFileChange($event, 'logotipo')" accept="image/*" class="hidden" #logotipoInput />
                            <button (click)="logotipoInput.click()" type="button" class="px-4 py-2 bg-white/5 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-widest rounded-xl cursor-pointer border border-white/10 w-full mb-1">
                                <i class="pi pi-upload mr-2"></i> Subir Logotipo
                            </button>
                            <div class="text-[8px] text-white/50 truncate max-w-[120px] mx-auto mb-2" [title]="empresaForm.logotipoFileName || ''">
                                {{ empresaForm.logotipoFileName ? 'Nuevo: ' + empresaForm.logotipoFileName : (empresaForm.logotipo ? 'Logotipo actual' : 'Ningún archivo') }}
                            </div>
                        </div>
                        <div *ngIf="empresaForm.logotipo" class="empresa-logo-preview w-40 h-20 bg-slate-800 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden p-2">
                            <img [src]="empresaForm.logotipo" alt="Logotipo" class="w-full h-full object-contain" />
                        </div>
                        <div *ngIf="!empresaForm.logotipo" class="text-[8px] text-white/20 uppercase tracking-widest">Sin logotipo cargado</div>
                    </div>
                </div>
            </div>

            <ng-template pTemplate="footer">
                <div class="flex justify-end pt-2 gap-3">
                    <button (click)="showModalEmpresa = false" 
                            class="px-8 py-3 bg-white/5 hover:bg-white/10 text-white/60 font-black text-[10px] uppercase tracking-[0.3em] rounded-xl border border-white/5 cursor-pointer transition-all active:scale-95">
                        Cancelar
                    </button>
                    <button (click)="guardarEmpresa()" 
                            [disabled]="saving"
                            class="px-8 py-3 bg-cyan-500 hover:bg-cyan-400 text-white font-black text-[10px] uppercase tracking-[0.3em] rounded-xl cursor-pointer transition-all active:scale-95 shadow-lg border-none">
                        {{ saving ? 'Guardando...' : 'Guardar Configuración' }}
                    </button>
                </div>
            </ng-template>
        </p-dialog>

      </main>

    </div>
  `,
  styles: [`
    :host ::ng-deep .p-password input { width: 100% !important; }
    
    .shadow-glow { box-shadow: 0 0 25px -5px currentColor; }
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(15, 23, 42, 0.2); border-radius: 10px; }
    :host-context(.dark-mode) .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.15); }
    .custom-scrollbar { scrollbar-width: thin; scrollbar-color: rgba(15, 23, 42, 0.2) transparent; }
    :host-context(.dark-mode) .custom-scrollbar { scrollbar-color: rgba(255, 255, 255, 0.15) transparent; }

    .animate-premium-entry { animation: premiumEntry 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
    .animate-premium-loading { animation: spin 1s linear infinite; }
    .stagger-2 { animation-delay: 0.2s; }

    @keyframes premiumEntry {
        from { opacity: 0; transform: translateY(30px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
    @keyframes marquee {
        0% { transform: translateX(100%); }
        100% { transform: translateX(-100%); }
    }
    .animate-marquee {
        animation: marquee 30s linear infinite;
        display: inline-flex;
    }
    .glass-panel { background: rgba(15, 23, 42, 0.4); backdrop-filter: blur(16px); }
    
    ::ng-deep .premium-dialog .p-dialog-header { 
        background: #0f172a !important; 
        color: white !important; 
        border: none !important;
        padding: 1.5rem 2rem 0.5rem !important;
        border-top-left-radius: 2rem !important;
        border-top-right-radius: 2rem !important;
    }
    ::ng-deep .premium-dialog .p-dialog-content { 
        background: #0f172a !important; 
        color: white !important; 
        padding: 1rem 2rem !important; 
        border: none !important;
    }
    ::ng-deep .premium-dialog .p-dialog-footer {
        background: #0f172a !important;
        border: none !important;
        padding: 1rem 2rem 2rem !important;
        border-bottom-left-radius: 2rem !important;
        border-bottom-right-radius: 2rem !important;
    }
    ::ng-deep .p-dialog-mask { backdrop-filter: blur(8px) brightness(0.2); }
    ::ng-deep .premium-dialog { 
        margin-top: 5vh !important; 
        border-radius: 2rem !important; 
        border: 1px solid rgba(255,255,255,0.1) !important; 
        box-shadow: 0 50px 100px -20px rgba(0,0,0,0.7) !important; 
        background: #0f172a !important;
    }


    .full-field { width: 100%; border-radius: 1rem !important; background: rgba(255,255,255,0.05) !important; border: 1px solid rgba(255,255,255,0.1) !important; color: white !important; }
    .full-field:focus { border-color: #06b6d4 !important; box-shadow: 0 0 15px rgba(6,182,212,0.2) !important; }
    .shadow-glow { box-shadow: 0 0 30px rgba(6,182,212,0.3); }

    /* Custom Report Table Styles */
    .custom-report-table { background: transparent !important; }
    .custom-report-table .p-datatable-thead > tr > th { background: rgba(255,255,255,0.02) !important; color: rgba(255,255,255,0.4) !important; border-bottom: 1px solid rgba(255,255,255,0.1) !important; }
    .custom-report-table .p-datatable-tbody > tr { background: transparent !important; color: white !important; }
    .custom-report-table .p-datatable-tbody > tr > td { border-bottom: 1px solid rgba(255,255,255,0.05) !important; }
    
    /* Paginator Customization */
    ::ng-deep .custom-report-table .p-paginator { 
        background: rgba(255,255,255,0.02) !important; 
        border: none !important; 
        padding: 1rem !important; 
    }
    ::ng-deep .custom-report-table .p-paginator .p-paginator-pages .p-paginator-page {
        background: transparent !important;
        color: rgba(255,255,255,0.4) !important;
        border-radius: 12px !important;
        min-width: 2.5rem !important;
        height: 2.5rem !important;
        font-weight: 800 !important;
        font-size: 11px !important;
        transition: all 0.3s !important;
    }
    ::ng-deep .custom-report-table .p-paginator .p-paginator-pages .p-paginator-page.p-highlight {
        background: #06b6d4 !important;
        color: white !important;
        box-shadow: 0 0 20px rgba(6,182,212,0.4) !important;
    }
    ::ng-deep .custom-report-table .p-paginator .p-link {
        color: rgba(255,255,255,0.2) !important;
        width: 2.5rem !important;
        height: 2.5rem !important;
    }
    ::ng-deep .custom-report-table .p-paginator .p-link:not(.p-disabled):hover {
        background: rgba(255,255,255,0.05) !important;
        color: white !important;
    }
    ::ng-deep .p-dropdown {
        background: rgba(255,255,255,0.05) !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
        border-radius: 12px !important;
    }
    ::ng-deep .p-dropdown .p-dropdown-label {
        color: white !important;
        font-size: 11px !important;
        font-weight: 800 !important;
    }
    ::ng-deep .p-dropdown-panel {
        background: #1a2332 !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-item {
        color: white !important;
    }
    ::ng-deep .p-dropdown-panel .p-dropdown-item.p-highlight {
        background: #06b6d4 !important;
    }
    ::ng-deep .scrollbar-none::-webkit-scrollbar { display: none !important; }
    ::ng-deep .scrollbar-none { -ms-overflow-style: none !important; scrollbar-width: none !important; }

    /* =====================================================
       MULTISELECT PANEL — Fondo sólido opaco (sin transparencia)
       Evita que el contenido de fondo se vea a través del dropdown
       ===================================================== */
    ::ng-deep .p-multiselect-panel {
        background: #1a2332 !important;
        border: 1px solid rgba(255,255,255,0.12) !important;
        border-radius: 16px !important;
        box-shadow: 0 20px 60px rgba(0,0,0,0.7) !important;
        overflow: hidden !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-header {
        background: #111d2b !important;
        border-bottom: 1px solid rgba(255,255,255,0.08) !important;
        padding: 10px 14px !important;
        border-radius: 16px 16px 0 0 !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-filter-container input {
        background: rgba(255,255,255,0.05) !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
        color: white !important;
        border-radius: 8px !important;
        font-size: 11px !important;
        font-weight: 600 !important;
        padding: 6px 10px 6px 32px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-filter-container input::placeholder {
        color: rgba(255,255,255,0.3) !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-filter-container .p-multiselect-filter-icon {
        color: rgba(255,255,255,0.3) !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-items-wrapper {
        background: #1a2332 !important;
        max-height: 220px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-items {
        background: #1a2332 !important;
        padding: 6px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-item {
        background: transparent !important;
        color: rgba(255,255,255,0.85) !important;
        border-radius: 8px !important;
        padding: 8px 12px !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        letter-spacing: 0.05em !important;
        transition: background 0.15s !important;
        gap: 10px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-item:hover {
        background: rgba(16,185,129,0.12) !important;
        color: #34d399 !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-item.p-highlight {
        background: rgba(16,185,129,0.15) !important;
        color: #34d399 !important;
    }
    /* Checkbox dentro del item */
    ::ng-deep .p-multiselect-panel .p-multiselect-item .p-checkbox .p-checkbox-box {
        background: rgba(255,255,255,0.05) !important;
        border: 2px solid rgba(255,255,255,0.2) !important;
        border-radius: 5px !important;
        width: 16px !important;
        height: 16px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-item .p-checkbox .p-checkbox-box.p-highlight {
        background: #10b981 !important;
        border-color: #10b981 !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-item .p-checkbox .p-checkbox-box .p-checkbox-icon {
        color: white !important;
        font-size: 10px !important;
        font-weight: 900 !important;
    }
    /* Header checkbox (seleccionar todos) */
    ::ng-deep .p-multiselect-panel .p-multiselect-header .p-checkbox .p-checkbox-box {
        background: rgba(255,255,255,0.05) !important;
        border: 2px solid rgba(255,255,255,0.2) !important;
        border-radius: 5px !important;
    }
    ::ng-deep .p-multiselect-panel .p-multiselect-header .p-checkbox .p-checkbox-box.p-highlight {
        background: #10b981 !important;
        border-color: #10b981 !important;
    }
    /* El trigger (campo cerrado) del multiselect */
    ::ng-deep .p-multiselect {
        background: rgba(255,255,255,0.04) !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
        border-radius: 12px !important;
        transition: border-color 0.2s !important;
    }
    ::ng-deep .p-multiselect:hover,
    ::ng-deep .p-multiselect.p-focus {
        border-color: rgba(16,185,129,0.5) !important;
        box-shadow: 0 0 0 2px rgba(16,185,129,0.15) !important;
    }
    ::ng-deep .p-multiselect .p-multiselect-label {
        color: rgba(255,255,255,0.7) !important;
        font-size: 11px !important;
        font-weight: 700 !important;
        padding: 10px 14px !important;
    }
    ::ng-deep .p-multiselect .p-multiselect-trigger {
        color: rgba(255,255,255,0.3) !important;
        width: 2.5rem !important;
    }
    /* Chips dentro del trigger cuando hay selección */
    ::ng-deep .p-multiselect .p-multiselect-token {
        background: rgba(16,185,129,0.2) !important;
        color: #34d399 !important;
        border-radius: 6px !important;
        font-size: 10px !important;
        font-weight: 800 !important;
        padding: 2px 8px !important;
        border: 1px solid rgba(16,185,129,0.3) !important;
    }
    ::ng-deep .p-multiselect .p-multiselect-token .p-multiselect-token-icon {
        color: #34d399 !important;
        margin-left: 4px !important;
        font-size: 9px !important;
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('modulosContainer') modulosContainer!: ElementRef;
  @ViewChild('campanaScrollContainer') campanaScrollContainer!: ElementRef;

  scrollModulos(direccion: number) {
    if (this.modulosContainer) {
      const scrollAmount = 350;
      this.modulosContainer.nativeElement.scrollBy({
        left: direccion * scrollAmount,
        behavior: 'smooth'
      });
    }
  }

  toggleCampanaForm() {
    this.showCampanaForm = !this.showCampanaForm;
    this.cdr.detectChanges();
  }

  ngAfterViewChecked() {
    if (this.pendingScrollToBottom && this.campanaScrollContainer) {
      this.pendingScrollToBottom = false;
      const el = this.campanaScrollContainer.nativeElement;
      setTimeout(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }), 100);
    }
  }

  private service = inject(AtencionService);
  private auth = inject(AuthService);
  private msg = inject(MessageService);
  private router = inject(Router);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  public cdr = inject(ChangeDetectorRef);
  private ngZone = inject(NgZone);

  user: any = null;
  empresa: any = null;
  areaNombre = '';
  stats: any = { hoy: 0, promedio: '0s', atendidos: 0, enEspera: 0, enAtencion: 0, misAtenciones: 0 };
  cola: any[] = [];
  terminoBusquedaCola: string = '';

  get colaFiltrada() {
    if (!this.terminoBusquedaCola) return this.cola;
    const lowerTerm = this.terminoBusquedaCola.toLowerCase();
    return this.cola.filter(t => 
      (t.codigoTicket && t.codigoTicket.toLowerCase().includes(lowerTerm)) ||
      (t.nombreCiudadano && t.nombreCiudadano.toLowerCase().includes(lowerTerm)) ||
      (t.dniCiudadano && t.dniCiudadano.toLowerCase().includes(lowerTerm))
    );
  }

  turnoActual: any = null;
  showModalReporteAtenciones = false;
  reporteAtenciones: any[] = [];
  fechaInicioReporte: string = '';
  fechaFinReporte: string = '';

  get reporteAtencionesFiltradas() {
    if (!this.reporteAtenciones) return [];
    let filtradas = [...this.reporteAtenciones];

    if (this.fechaInicioReporte) {
      const inicio = new Date(this.fechaInicioReporte + 'T00:00:00');
      filtradas = filtradas.filter(item => {
        if (!item.fechaSolicitud) return false;
        const d = new Date(item.fechaSolicitud);
        return d >= inicio;
      });
    }

    if (this.fechaFinReporte) {
      const fin = new Date(this.fechaFinReporte + 'T23:59:59');
      filtradas = filtradas.filter(item => {
        if (!item.fechaSolicitud) return false;
        const d = new Date(item.fechaSolicitud);
        return d <= fin;
      });
    }

    return filtradas;
  }
  lastQueueCount: number = 0;
  isMuted: boolean = false;
  
  arbolAreas: any[] = [];
  filtroNombreEstructura: string = '';
  filtroEstadoEstructura: 'TODOS' | 'A' | 'I' = 'TODOS';
  paginaActualEstructura: number = 0;
  itemsPorPaginaEstructura: number = 6;
  listaAreasPlana: any[] = [];
  usuariosSistema: any[] = [];
  personalPendiente: any[] = [];
  filtroNombreUsuario: string = '';
  filtroAreaUsuario: any = null;
  filtroEstadoUsuario: any = null;
  pantallas: any[] = [];
  pantallaAsignada: any = null;
  misPantallasAsignadas: any[] = [];
  showModalSelectorTv = false;
  
  showModalArea = false;
  showModalPersonal = false;
  showModalPantalla = false;
  showModalGestorTvs = false;
  showModalGestionUsuarios = false;
  showModalUsuarioForm = false;
  showModalStatsGlobal = false;
  showModalGestionTickets = false;
  showModalEditarTicket = false;
  showModalCampanas = false;
  showModalEmpresa = false;
  empresaForm: any = { ruc: '', razonSocial: '', direccion: '', telefonoSoporte: '', logo: '', logotipo: '' };

  campanasList: any[] = [];
  dragIndex: number | null = null;
  ordenHaCambiado = false;
  showCampanaForm = true;
  private pendingScrollToBottom = false;

  onDragStart(event: DragEvent, index: number) {
    this.dragIndex = index;
    event.dataTransfer?.setData('text/plain', String(index));
  }

  onDragOver(event: DragEvent, index: number) {
    event.preventDefault();
  }

  onDrop(event: DragEvent, index: number) {
    event.preventDefault();
    if (this.dragIndex === null || this.dragIndex === index) return;
    const item = this.campanasList.splice(this.dragIndex, 1)[0];
    this.campanasList.splice(index, 0, item);
    this.dragIndex = null;
    this.ordenHaCambiado = true;
  }

  guardarOrdenCampanas() {
    const ordenMap: { [key: number]: number } = {};
    this.campanasList.forEach((c, i) => ordenMap[c.id] = i);
    this.service.reordenarCampanas(ordenMap).subscribe(() => {
      this.msg.add({ severity: 'success', summary: 'Orden Guardado', detail: 'Secuencia de campañas actualizada.' });
      this.ordenHaCambiado = false;
    });
  }

  campanaForm: any = { titulo: '', subtitulo: '', url: '', tipo: 'video', activo: true, isGlobal: true, duracion: 30 };
  selectedFile: File | null = null;
  uploadType: 'file' | 'url' = 'file';
  pantallasDisponibles: any[] = [];
  selectedPantallas: number[] = [];
  
  saving = false;
  showFormPassword = false;
  nuevaPassword = '';
  confirmarPassword = '';
  savingPassword = false;

  uploadProgress = 0;
  loadingStats = false;
  loadingTickets = false;
  statsGlobal: any = null;

  filtroNombreTicket: string = '';
  filtroAreaTicket: any = null;
  filtroEstadoTicket: string = '';
  filtroFechaInicio: string = '';
  filtroFechaFin: string = '';

  paginaActualTicket: number = 0;
  ticketsPorPagina: number = 5;

  ticketsMaster: any[] = [];

  get ticketsMasterFiltrados() {
    return this.ticketsMaster || [];
  }

  get totalTicketsFiltrados() {
    return this.ticketsMasterFiltrados.length;
  }

  get totalPaginasTickets() {
    return Math.ceil(this.totalTicketsFiltrados / this.ticketsPorPagina);
  }

  get ticketsMasterPaginados() {
    const list = this.ticketsMasterFiltrados;
    const start = this.paginaActualTicket * this.ticketsPorPagina;
    return list.slice(start, start + this.ticketsPorPagina);
  }

  cambiarPaginaTickets(delta: number) {
    const nueva = this.paginaActualTicket + delta;
    if (nueva >= 0 && nueva < this.totalPaginasTickets) {
      this.paginaActualTicket = nueva;
      this.cdr.detectChanges();
    }
  }

  get arbolAreasFiltradas() {
    if (!this.arbolAreas) return [];
    let filtradas = [...this.arbolAreas];
    if (this.filtroNombreEstructura) {
      const q = this.filtroNombreEstructura.toLowerCase().trim();
      filtradas = filtradas.filter(p =>
        (p.nombre && p.nombre.toLowerCase().includes(q)) ||
        (p.hijas && p.hijas.some((h: any) => h.nombre && h.nombre.toLowerCase().includes(q)))
      );
    }
    if (this.filtroEstadoEstructura !== 'TODOS') {
      filtradas = filtradas.filter(p => p.estado === this.filtroEstadoEstructura);
    }
    return filtradas;
  }

  get totalAreasFiltradas() {
    return this.arbolAreasFiltradas.length;
  }

  get totalPaginasAreas() {
    return Math.ceil(this.totalAreasFiltradas / this.itemsPorPaginaEstructura);
  }

  get arbolAreasPaginadas() {
    const list = this.arbolAreasFiltradas;
    const start = this.paginaActualEstructura * this.itemsPorPaginaEstructura;
    return list.slice(start, start + this.itemsPorPaginaEstructura);
  }

  cambiarPaginaAreas(delta: number) {
    const nueva = this.paginaActualEstructura + delta;
    if (nueva >= 0 && nueva < this.totalPaginasAreas) {
      this.paginaActualEstructura = nueva;
      this.cdr.detectChanges();
    }
  }

  resetearFiltrosTickets() {
    this.filtroNombreTicket = '';
    this.filtroAreaTicket = null;
    this.filtroEstadoTicket = '';
    this.filtroFechaInicio = '';
    this.filtroFechaFin = '';
    this.paginaActualTicket = 0;
    this.buscarTicketsAuditoria();
  }

  ticketEdicion: any = { id: null, dniCiudadano: '', nombreCiudadano: '', areaId: null };
  parentName = '';
  
  areaEdicion: any = {
    nombre: '',
    numArea: '',
    descripcion: '',
    idAreaPadre: null,
    tipo: 'ATENCION',
    idTipoAte: '1',
    centroCosto: 'MUNICIPAL'
  };
  
  pantallaEdicion: any = { nombre: '', ubicacion: '', areaIds: [], horaInicio: '', horaFin: '', campanasPausadas: false };
  hoy: Date = new Date();
  activeStatsTab: string = 'ciudadanos';
  setStatsTab(tab: string) {
    this.activeStatsTab = tab;
    this.cdr.detectChanges();
  }

  setUploadType(type: 'file' | 'url') {
    this.uploadType = type;
    this.cdr.detectChanges();
  }

  leaderboardPersonal: any[] = [];
  heatmapActividad: any[] = [];
  cargaOperativaPercent: number = 0;
  densidadHoraria: any[] = [];
  peakTimeLabel: string = '--:--';
  tickerAtenciones: any[] = [];

  rolesSistema = [
    { label: 'S. Administrador', value: 'SUPER_ADMIN' },
    { label: 'Admin Área', value: 'ADMIN_AREA' },
    { label: 'Funcionario', value: 'FUNCIONARIO' },
    { label: 'Páramo Totem', value: 'RECEPCION_TOTEM' }
  ];
  usuarioEdicion: any = { nombreCompleto: '', email: '', password: '', rol: 'FUNCIONARIO', areaId: null, ventanilla: '' };

  private refreshSub?: Subscription;
  private vocesPremium: SpeechSynthesisVoice[] = [];

  ngOnInit() {
    try {
        if ('speechSynthesis' in window) {
            const cargarVoces = () => {
                const voces = window.speechSynthesis.getVoices();
                this.vocesPremium = voces.filter(v => 
                    v.lang.startsWith('es') && 
                    (v.name.includes('Google') || v.name.includes('Microsoft Sabina') || v.name.includes('Neural'))
                );
                if (this.vocesPremium.length === 0) this.vocesPremium = voces.filter(v => v.lang.startsWith('es'));
            };
            if (window.speechSynthesis.onvoiceschanged !== undefined) {
                window.speechSynthesis.onvoiceschanged = cargarVoces;
            }
            cargarVoces();
        }

        const rawUser = this.auth.getUser();
        if (rawUser && rawUser !== 'null' && rawUser !== 'undefined') {
            this.user = rawUser;
        }
        
        this.service.obtenerEmpresaPublico().subscribe({
            next: (res: any) => {
                this.empresa = res;
            }
        });

        this.cargarPantallas();
        
        if (!this.user) {
            this.logout();
            return;
        }

        if (this.user.rol === 'SUPER_ADMIN') {
            this.cargarDatosAdmin();
        } else if (this.user.areaId && this.user.areaId !== 'null' && this.user.areaId !== 0) {
            this.service.obtenerArea(this.user.areaId).subscribe({
                next: (res: any) => {
                    this.areaNombre = res.data.nombre;
                    this.cargarPantallas();
                },
                error: () => {
                    this.areaNombre = 'Oficina Activa';
                    this.cargarPantallas();
                }
            });
            this.refrescarDatos();
            this.ngZone.runOutsideAngular(() => {
                this.refreshSub = interval(30000).subscribe(() => {
                    this.ngZone.run(() => this.refrescarDatos());
                });
            });
        }
    } catch (e) {
        console.error("CRITICAL_AUTH_ERROR:", e);
        this.logout();
    }
  }

  cargarPantallas() {
    const rawUser = this.auth.getUser();
    if (rawUser) {
        this.user = rawUser;
    }
    const loader = this.service.obtenerPantallasAdmin();

    loader.subscribe({
        next: (data) => {
            if (!data) return;
            this.pantallas = data;
            this.pantallasDisponibles = data.map((p: any) => ({ label: p.nombre, value: p.id }));
            
            if (this.user && this.user.areaId) {
                const userAreaId = Number(this.user.areaId);
                
                this.misPantallasAsignadas = data.filter((p: any) => p.areaIds?.some((id: any) => 
                    Number(id) === userAreaId
                ));
                
                if (this.misPantallasAsignadas.length === 0 && this.areaNombre) {
                    const searchName = this.areaNombre.toLowerCase().trim();
                    this.misPantallasAsignadas = data.filter((p: any) => 
                        p.nombre?.toLowerCase().includes(searchName) || 
                        p.ubicacion?.toLowerCase().includes(searchName)
                    );
                }

                if (this.misPantallasAsignadas.length === 0 && data.length > 0) {
                    this.misPantallasAsignadas = [data[0]];
                }
            } else if (data.length > 0) {
                this.misPantallasAsignadas = [data[0]];
            }

            this.pantallaAsignada = this.misPantallasAsignadas.length > 0 ? this.misPantallasAsignadas[0] : null;
        },
        error: (err: any) => {
            this.service.obtenerPantallas().subscribe({
                next: (fallbackData) => {
                    if (fallbackData && fallbackData.length > 0) {
                        this.pantallas = fallbackData;
                        this.pantallasDisponibles = fallbackData.map((p: any) => ({ label: p.nombre, value: p.id }));
                        this.misPantallasAsignadas = [fallbackData[0]];
                        this.pantallaAsignada = fallbackData[0];
                    }
                }
            });
        }
    });
  }

  private cargarPantallasParaModal() {
    this.service.obtenerPantallasAdmin().subscribe({
        next: (data: any[]) => {
            if (data && data.length > 0) {
                this.pantallasDisponibles = data.map((p: any) => ({ label: p.nombre, value: p.id }));
                setTimeout(() => this.cdr.markForCheck(), 0);
            }
        },
        error: () => {
            this.service.obtenerPantallas().subscribe({
                next: (fallback: any[]) => {
                    if (fallback && fallback.length > 0) {
                        this.pantallasDisponibles = fallback.map((p: any) => ({ label: p.nombre, value: p.id }));
                        setTimeout(() => this.cdr.markForCheck(), 0);
                    }
                }
            });
        }
    });
  }

  irATv() {
    if (this.misPantallasAsignadas.length > 1) {
        this.showModalSelectorTv = true;
    } else if (this.misPantallasAsignadas.length === 1) {
        window.open(`/tv/${this.misPantallasAsignadas[0].id}`, '_blank');
    } else if (this.pantallaAsignada) {
        window.open(`/tv/${this.pantallaAsignada.id}`, '_blank');
    }
  }

  abrirDisplay(id: number) {
    window.open(`/tv/${id}`, '_blank');
    this.showModalSelectorTv = false;
  }

  getFuncionariosPorPantalla(pantalla: any): any[] {
    const ids = pantalla.areaIds || [];
    if (!ids.length || !this.usuariosSistema.length) return [];
    return this.usuariosSistema.filter(u => u.areaId && ids.includes(Number(u.areaId)));
  }

   cargarDatosAdmin() {
     this.service.obtenerArbolAreasAdmin().subscribe({
       next: (res) => this.arbolAreas = res,
       error: () => this.msg.add({severity:'error', summary:'Error', detail:'No se pudo sincronizar la arquitectura municipal'})
     });
     this.service.obtenerAreas().subscribe(areas => this.listaAreasPlana = areas);
     this.service.obtenerPantallasAdmin().subscribe(pantallas => this.pantallas = pantallas);
     this.listarTodoElPersonal();
   }

  abrirModalPersonal() {
    this.service.obtenerUsuarios().subscribe({
      next: (usuarios) => {
        this.personalPendiente = usuarios
          .filter(u => u.rol === 'FUNCIONARIO' && (!u.areaId || u.areaId == 0))
          .map(u => ({ ...u, tempAreaId: null }));
        this.showModalPersonal = true;
        this.cdr.detectChanges();
      },
      error: () => this.msg.add({severity:'error', summary:'Error', detail:'No se pudo recuperar la lista de personal'})
    });
  }

  activarFuncionario(funcionario: any) {
    const updateData = { areaId: funcionario.tempAreaId, activo: true };
    this.service.actualizarUsuario(funcionario.id, updateData).subscribe({
      next: () => {
        this.msg.add({severity:'success', summary:'Personal Activado', detail: `${funcionario.nombreCompleto} ya tiene oficina.`});
        this.personalPendiente = this.personalPendiente.filter(u => u.id !== funcionario.id);
        if (this.personalPendiente.length === 0) this.showModalPersonal = false;
        if (this.showModalGestionUsuarios) this.listarTodoElPersonal();
      },
      error: () => this.msg.add({severity:'error', summary:'Error', detail:'No se pudo completar la activación'})
    });
  }

  abrirModalGestionUsuarios() {
    this.listarTodoElPersonal();
    this.showModalGestionUsuarios = true;
  }

  listarTodoElPersonal() {
    this.service.obtenerUsuarios().subscribe({
      next: (res) => {
        let list = res || [];
        if (this.filtroNombreUsuario) {
          const q = this.filtroNombreUsuario.toLowerCase().trim();
          list = list.filter(u => u.nombreCompleto && u.nombreCompleto.toLowerCase().includes(q));
        }
        if (this.filtroAreaUsuario) {
          list = list.filter(u => u.areaId === this.filtroAreaUsuario);
        }
        if (this.filtroEstadoUsuario !== null) {
          const isActivo = this.filtroEstadoUsuario === 'ACTIVO';
          list = list.filter(u => u.activo === isActivo);
        }
        this.usuariosSistema = list;
      },
      error: () => this.msg.add({severity:'error', summary:'Error', detail:'No se pudo recuperar la lista completa de personal'})
    });
  }

  resetearFiltrosUsuarios() {
    this.filtroNombreUsuario = '';
    this.filtroAreaUsuario = null;
    this.filtroEstadoUsuario = null;
    this.listarTodoElPersonal();
  }

  toggleEstadoUsuario(u: any) {
    const operation = u.activo ? this.service.desactivarUsuario(u.id) : this.service.activarUsuario(u.id);
    operation.subscribe({
      next: () => {
        this.msg.add({severity:'success', summary:'Estado Actualizado', detail: `Usuario ${u.activo ? 'desactivado' : 'activado'} correctamente.`});
        this.listarTodoElPersonal();
      },
      error: () => this.msg.add({severity:'error', summary:'Control de Bajas', detail: 'No se pudo alterar el estado del usuario.'})
    });
  }

  abrirModalCrearUsuario() {
    this.usuarioEdicion = { id: null, nombreCompleto: '', email: '', password: '', rol: 'FUNCIONARIO', areaId: null, ventanilla: '' };
    this.showModalUsuarioForm = true;
    this.cdr.detectChanges();
  }

  abrirModalEditarUsuario(u: any) {
    this.usuarioEdicion = { id: u.id, nombreCompleto: u.nombreCompleto, email: u.email, rol: u.rol, areaId: u.areaId, ventanilla: u.ventanilla || '' };
    this.showModalUsuarioForm = true;
    this.cdr.detectChanges();
  }

  guardarUsuario() {
    if (!this.usuarioEdicion.nombreCompleto) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar el nombre completo.'});
      return;
    }
    if (!this.usuarioEdicion.email) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar el correo institucional.'});
      return;
    }
    if (!this.usuarioEdicion.id && !this.usuarioEdicion.password) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar una contraseña.'});
      return;
    }
    if (!this.usuarioEdicion.rol) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe asignar un rol.'});
      return;
    }
    if (!this.usuarioEdicion.areaId) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe asignar una sede o área.'});
      return;
    }
    this.saving = true;

    const payload = { ...this.usuarioEdicion };
    if (payload.password === "" || payload.password === null) {
        delete payload.password;
    }

    const op = payload.id 
        ? this.service.actualizarUsuario(payload.id, payload)
        : this.service.crearUsuario(payload);
    op.subscribe({
        next: (res: any) => {
            if (res && res.success === false) {
                this.msg.add({severity:'warn', summary:'Atención', detail: res.message || 'Fallo al guardar usuario'});
                this.saving = false;
                return;
            }
            this.msg.add({severity:'success', summary:'Padrón Actualizado', detail:'Personal municipal gestionado.'});
            this.showModalUsuarioForm = false;
            this.listarTodoElPersonal();
            this.saving = false;
        },
        error: (err: any) => {
            this.saving = false;
            const msg = err.error?.message || err.message || 'Fallo al guardar usuario';
            this.msg.add({severity:'warn', summary:'Validación', detail: msg});
        }
    });
  }

  toggleFormPassword() {
    if (this.showFormPassword) {
      this.nuevaPassword = '';
      this.confirmarPassword = '';
      this.savingPassword = false;
    }
    this.showFormPassword = !this.showFormPassword;
  }

  generarPasswordTemporal() {
    const mayus = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; 
    const minus = 'abcdefghjkmnpqrstuvwxyz';   
    const nums  = '23456789';                    
    const getRand = (str: string) => str[Math.floor(Math.random() * str.length)];
    const pass = 
      getRand(mayus) + getRand(mayus) +
      getRand(minus) + getRand(minus) + getRand(minus) + getRand(minus) +
      getRand(nums)  + getRand(nums);
    const mezclada = pass.split('').sort(() => Math.random() - 0.5).join('');
    this.nuevaPassword = mezclada;
    this.confirmarPassword = mezclada;
  }

  copiarAlPortapapeles(texto: string) {
    navigator.clipboard.writeText(texto).then(() => {
      this.msg.add({severity:'success', summary:'Copiado', detail:'Contraseña copiada al portapapeles.'});
    }).catch(() => {
      const el = document.createElement('textarea');
      el.value = texto;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      this.msg.add({severity:'info', summary:'Copiado', detail:'Contraseña copiada al portapapeles.'});
    });
  }

  cerrarFormPassword() {
    this.showFormPassword = false;
    this.nuevaPassword = '';
    this.confirmarPassword = '';
    this.savingPassword = false;
  }

  ejecutarResetPassword() {
    if (!this.usuarioEdicion.id) return;
    if (!this.nuevaPassword || this.nuevaPassword.length < 4) {
      this.msg.add({severity:'warn', summary:'Contraseña inválida', detail:'La contraseña debe tener al menos 4 caracteres.'});
      return;
    }
    if (this.nuevaPassword !== this.confirmarPassword) {
      this.msg.add({severity:'warn', summary:'No coinciden', detail:'La nueva contraseña y la confirmación no coinciden.'});
      return;
    }
    this.savingPassword = true;
    this.service.resetPasswordUsuario(this.usuarioEdicion.id, this.nuevaPassword).subscribe({
      next: () => {
        this.msg.add({severity:'success', summary:'Contraseña Actualizada', detail:'La contraseña del usuario ha sido reseteada correctamente.'});
        this.cerrarFormPassword();
        this.savingPassword = false;
      },
      error: (err: any) => {
        this.savingPassword = false;
        const errMsg = err.error?.message || err.message || 'No se pudo resetear la contraseña';
        this.msg.add({severity:'error', summary:'Error', detail: errMsg});
      }
    });
  }

  abrirModalNuevaArea(padre?: any) {
    this.areaEdicion = { nombre: '', numArea: '', descripcion: '', idAreaPadre: padre ? padre.idArea : null, tipo: 'ATENCION', idTipoAte: '1', centroCosto: 'MUNICIPAL' };
    this.parentName = padre ? padre.nombre : '';
    this.showModalArea = true;
  }

  abrirModalEditarArea(area: any) {
    this.areaEdicion = { ...area };
    this.parentName = 'Actualización Directa';
    this.showModalArea = true;
  }

  toggleEstadoArea(area: any) {
    const nuevoEstado = area.estado === 'A' ? 'I' : 'A';
    this.service.cambiarEstadoArea(area.idArea, nuevoEstado).subscribe({
        next: () => {
            this.msg.add({severity:'success', summary:'Estructura Actualizada', detail: `Área ${nuevoEstado === 'A' ? 'Activa' : 'Desactivada'}`});
            this.cargarDatosAdmin();
        }
    });
  }

  guardarArea() {
    if (!this.areaEdicion.nombre) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar el nombre de la dependencia.'});
      return;
    }
    const esHija = !!this.areaEdicion.idAreaPadre && !this.areaEdicion.idArea;
    if (!esHija && !this.areaEdicion.numArea) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar las siglas o código para el área raíz.'});
      return;
    }
    this.saving = true;
    const operation = this.areaEdicion.idArea ? this.service.actualizarArea(this.areaEdicion.idArea, this.areaEdicion) : this.service.crearArea(this.areaEdicion);
    operation.subscribe({
      next: (res: any) => {
        if (res && res.success === false) {
          this.msg.add({severity:'warn', summary:'Atención', detail: res.message || 'Fallo al guardar área'});
          this.saving = false;
          return;
        }
        this.msg.add({severity:'success', summary: this.areaEdicion.idArea ? 'Área Actualizada' : 'Área Creada', detail: this.areaEdicion.idArea ? 'Los datos de la dependencia fueron actualizados correctamente.' : 'La nueva gerencia fue registrada en el sistema.'});
        this.showModalArea = false;
        this.cargarDatosAdmin();
        this.saving = false;
      },
      error: (err: any) => {
        this.saving = false;
        const msg = err.error?.message || err.message || 'Fallo al guardar área';
        this.msg.add({severity:'warn', summary:'Validación', detail: msg});
      }
    });
  }

  abrirEnlaceMonitor(id: number) {
    const url = `${window.location.origin}/tv/${id}`;
    window.open(url, '_blank', 'width=1280,height=720');
  }

  abrirModalPantalla(p: any = null) {
    if (p) {
        this.pantallaEdicion = { ...p };
        if (p.areas && p.areas.length > 0) {
            if (typeof p.areas[0] === 'object') {
                this.pantallaEdicion.areaIds = p.areas.map((a: any) => a.idArea || a.id);
            } else {
                this.pantallaEdicion.areaIds = [...p.areas];
            }
        } else {
            this.pantallaEdicion.areaIds = [];
        }
    } else {
        this.pantallaEdicion = { id: null, nombre: '', ubicacion: '', areaIds: [], repeticionesVoz: 3, horaInicio: '', horaFin: '', campanasPausadas: false };
    }
    this.showModalPantalla = true;
    this.cdr.detectChanges();
  }

  cerrarPantallaTV() {
    this.showModalPantalla = false;
    this.cdr.detectChanges();
  }

  guardarPantalla() {
    if (!this.pantallaEdicion.nombre) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar la descripción del monitor.'});
      return;
    }
    if (!this.pantallaEdicion.ubicacion) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar la zona.'});
      return;
    }
    if (!this.pantallaEdicion.areaIds || this.pantallaEdicion.areaIds.length === 0) {
      this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe vincular al menos un área.'});
      return;
    }
    if (this.pantallas && Array.isArray(this.pantallas)) {
      const exists = this.pantallas.some(p => 
        p.id !== this.pantallaEdicion.id && p.nombre?.toLowerCase().trim() === this.pantallaEdicion.nombre.toLowerCase().trim()
      );
      if (exists) {
        this.msg.add({severity:'warn', summary:'Validación', detail:'Ya existe una pantalla TV con esa misma descripción.'});
        return;
      }
    }
    this.saving = true;
    const reqData = { 
        nombre: this.pantallaEdicion.nombre, 
        ubicacion: this.pantallaEdicion.ubicacion, 
        repeticionesVoz: this.pantallaEdicion.repeticionesVoz,
        horaInicio: this.pantallaEdicion.horaInicio || null,
        horaFin: this.pantallaEdicion.horaFin || null,
        campanasPausadas: this.pantallaEdicion.campanasPausadas ?? false
    };
    const operation = this.pantallaEdicion.id ? this.service.actualizarPantalla(this.pantallaEdicion.id, reqData) : this.service.crearPantalla(reqData);
    operation.subscribe({
        next: (res: any) => {
            if (res && res.success === false) {
                this.msg.add({severity:'warn', summary:'Atención', detail: res.message || 'Fallo al guardar pantalla'});
                this.saving = false;
                return;
            }
            if (this.pantallaEdicion.areaIds?.length > 0) {
                this.service.vincularAreasPantalla(res.data.id, this.pantallaEdicion.areaIds).subscribe(() => {
                    this.msg.add({severity:'success', summary:'Monitor OK', detail:'TV vinculada.'});
                    this.showModalPantalla = false;
                    this.cargarDatosAdmin();
                    this.saving = false;
                });
            } else {
                this.showModalPantalla = false;
                this.cargarDatosAdmin();
                this.saving = false;
            }
        },
        error: (err: any) => {
            this.saving = false;
            const msg = err.error?.message || err.message || 'Fallo al guardar pantalla';
            this.msg.add({severity:'warn', summary:'Validación', detail: msg});
        }
    });
  }

  toggleEstadoPantalla(p: any) {
    const accion = p.activo ? 'desactivar' : 'activar';
    this.confirmationService.confirm({
      message: `¿Está seguro de que desea ${accion} esta terminal de TV?`,
      header: 'Confirmar Acción',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí',
      rejectLabel: 'No',
      accept: () => {
        this.service.cambiarEstadoPantalla(p.id, !p.activo).subscribe(() => this.cargarDatosAdmin());
      }
    });
  }

  togglePausaCampanas(p: any) {
    const pausar = !p.campanasPausadas;
    this.service.pausarCampanasPantalla(p.id, pausar).subscribe(() => {
      p.campanasPausadas = pausar;
      this.msg.add({ severity: 'info', summary: pausar ? 'Campañas Pausadas' : 'Campañas Reanudadas', detail: `TV "${p.nombre}": campañas ${pausar ? 'pausadas' : 'reanudadas'}` });
    });
  }

  filtroFechaInicioStats: string = '';
  filtroFechaFinStats: string = '';
  filtroAreaStats: any = null;
  ticketsStatsPool: any[] = [];

  abrirModalStatsGlobal() {
      this.loadingStats = true;
      this.showModalStatsGlobal = true;
      this.activeStatsTab = 'ciudadanos';
      this.hoy = new Date();
      this.filtroFechaInicioStats = '';
      this.filtroFechaFinStats = '';
      this.filtroAreaStats = null;
      
      this.buscarReporte();
  }

  buscarReporte() {
      this.loadingStats = true;
      
      const fInicio = this.filtroFechaInicioStats || undefined;
      const fFin = this.filtroFechaFinStats || undefined;

      this.service.obtenerTurnosAdmin(0, 5000, undefined, undefined, fInicio, fFin).subscribe({
          next: (res: any) => { 
              this.ticketsStatsPool = res.data.content || [];
              this.aplicarFiltrosStats();
              this.loadingStats = false; 
          },
          error: () => {
              this.loadingStats = false;
              this.msg.add({severity:'error', summary:'Error', detail:'No se pudieron cargar los datos del reporte.'});
          }
      });
  }

  aplicarFiltrosStats() {
    let filtrados = this.ticketsStatsPool && this.ticketsStatsPool.length > 0 ? [...this.ticketsStatsPool] : [];

    if (this.filtroFechaInicioStats) {
      filtrados = filtrados.filter(t => {
        const d = t.fechaHoraCreacion || t.fechaCreacion;
        if (!d) return false;
        return d.substring(0, 10) >= this.filtroFechaInicioStats;
      });
    }

    if (this.filtroFechaFinStats) {
      filtrados = filtrados.filter(t => {
        const d = t.fechaHoraCreacion || t.fechaCreacion;
        if (!d) return false;
        return d.substring(0, 10) <= this.filtroFechaFinStats;
      });
    }

    if (this.filtroAreaStats) {
      const areaId = typeof this.filtroAreaStats === 'object' ? (this.filtroAreaStats as any).idArea : this.filtroAreaStats;
      filtrados = filtrados.filter(t => Number(t.areaId) === Number(areaId));
    }

    const total = filtrados.length;
    let totalEspera = 0;
    let validEspera = 0;
    filtrados.forEach(t => {
      if (t.horaInicioAtencion && (t.fechaHoraCreacion || t.fechaCreacion)) {
        const start = new Date(t.fechaHoraCreacion || t.fechaCreacion);
        const attend = new Date(t.horaInicioAtencion);
        const waitMin = Math.max(0, (attend.getTime() - start.getTime()) / 60000);
        if (!isNaN(waitMin)) {
          totalEspera += waitMin;
          validEspera++;
        }
      }
    });
    const avgEspera = validEspera > 0 ? Math.round(totalEspera / validEspera) : 8;

    const cancelados = filtrados.filter(t => t.estado === 'CANCELADO' || t.estado === 'ANULADO').length;
    const porCancelados = total > 0 ? Math.round((cancelados / total) * 100) : 0;

    const areasMap = new Map();
    filtrados.forEach(t => {
      if (t.nombreArea) {
        const curr = areasMap.get(t.nombreArea) || 0;
        areasMap.set(t.nombreArea, curr + 1);
      }
    });

    const areasStats = Array.from(areasMap.entries()).map(([nombre, count]) => ({
      areaNombre: nombre,
      total: count
    })).sort((a,b) => b.total - a.total);

    const mapPer = new Map();
    filtrados.forEach((t: any) => {
      if (t.funcionarioAsignado && (t.estado === 'COMPLETADO' || t.estado === 'FINALIZADO')) {
        const curr = mapPer.get(t.funcionarioAsignado) || { nombre: t.funcionarioAsignado, tickets: 0, area: t.nombreArea };
        curr.tickets++;
        mapPer.set(t.funcionarioAsignado, curr);
      }
    });

    this.leaderboardPersonal = Array.from(mapPer.values()).sort((a,b) => b.tickets - a.tickets);
    this.tickerAtenciones = filtrados.slice(0, 5);

    this.statsGlobal = {
      totalTurnosHoy: total,
      promedioEsperaMinutos: avgEspera,
      porcentajeCancelados: porCancelados,
      areasStats: areasStats
    };

    const hoursCount = new Array(11).fill(0);
    filtrados.forEach(t => {
      const d = t.fechaHoraCreacion || t.fechaCreacion;
      if (d) {
        const dateObj = new Date(d);
        const h = dateObj.getHours();
        if (h >= 8 && h <= 18) {
          hoursCount[h - 8]++;
        }
      }
    });
    
    const maxDensity = Math.max(...hoursCount, 1);
    let peakHourIndex = 0;
    for(let i=1; i<hoursCount.length; i++) {
        if(hoursCount[i] > hoursCount[peakHourIndex]) peakHourIndex = i;
    }
    
    if (total === 0) {
        this.peakTimeLabel = '--:--';
    } else {
        const peakH = peakHourIndex + 8;
        const ampmPeak = peakH >= 12 ? 'PM' : 'AM';
        const h12Peak = peakH > 12 ? peakH - 12 : (peakH === 0 ? 12 : peakH);
        this.peakTimeLabel = `${h12Peak}:00 ${ampmPeak}`;
    }

    this.densidadHoraria = hoursCount.map((count, i) => {
        const h = i + 8;
        const ampm = h >= 12 ? 'p' : 'a';
        const h12 = h > 12 ? h - 12 : (h === 0 ? 12 : h);
        return {
            label: `${h12}${ampm}`,
            count: count,
            heightPercent: (count / maxDensity) * 100,
            isPeak: i === peakHourIndex && count > 0
        };
    });

    const atendidos = filtrados.filter(t => t.estado !== 'EN_ESPERA' && t.estado !== 'CANCELADO').length;
    this.cargaOperativaPercent = total > 0 ? Math.round((atendidos / total) * 100) : 0;

    const ultimos40 = [...filtrados].sort((a, b) => new Date(b.fechaHoraCreacion || b.fechaCreacion).getTime() - new Date(a.fechaHoraCreacion || a.fechaCreacion).getTime()).slice(0, 40);
    this.heatmapActividad = Array.from({length: 40}, (_, i) => {
        if (i < ultimos40.length) {
            const t = ultimos40[i];
            let level = 0;
            if (t.horaInicioAtencion) {
                const start = new Date(t.fechaHoraCreacion || t.fechaCreacion).getTime();
                const attend = new Date(t.horaInicioAtencion).getTime();
                const wait = Math.max(0, Math.round((attend - start) / 60000));
                if (wait <= 2) level = 1;
                else if (wait <= 10) level = 2;
                else level = 3;
                return { level, active: true, tooltip: `TKT: ${t.codigoTicket} (Espera: ${wait} min)` };
            } else if (t.estado === 'EN_ESPERA') {
                const start = new Date(t.fechaHoraCreacion || t.fechaCreacion).getTime();
                const wait = Math.max(0, Math.round((new Date().getTime() - start) / 60000));
                level = wait > 10 ? 3 : (wait > 2 ? 2 : 1);
                return { level, active: true, tooltip: `TKT: ${t.codigoTicket} (En Espera: ${wait} min)` };
            } else {
                level = 1;
                return { level, active: true, tooltip: `TKT: ${t.codigoTicket} - ${t.estado}` };
            }
        } else {
            return { level: 0, active: false, tooltip: 'Sin ticket' };
        }
    });
  }

  resetFiltrosStats() {
    this.filtroAreaStats = null;
    this.filtroFechaInicioStats = '';
    this.filtroFechaFinStats = '';
    this.buscarReporte();
  }

  descargarReporteInteligencia() {
    if (!this.ticketsStatsPool || this.ticketsStatsPool.length === 0) {
      this.msg.add({severity:'warn', summary:'Vacio', detail:'No hay datos para exportar.'});
      return;
    }
    const dataFiltrada = this.ticketsStatsPool.filter(t => {
      let pass = true;
      if (this.filtroFechaInicioStats) {
        const d = t.fechaHoraCreacion || t.fechaCreacion;
        if (d && d.substring(0, 10) < this.filtroFechaInicioStats) pass = false;
      }
      if (this.filtroFechaFinStats) {
        const d = t.fechaHoraCreacion || t.fechaCreacion;
        if (d && d.substring(0, 10) > this.filtroFechaFinStats) pass = false;
      }
      if (this.filtroAreaStats) {
        const areaId = typeof this.filtroAreaStats === 'object' ? (this.filtroAreaStats as any).idArea : this.filtroAreaStats;
        if (Number(t.areaId) !== Number(areaId)) pass = false;
      }
      return pass;
    });

    const esc = (v: any) => {
      const s = v ?? '';
      return '"' + String(s).replace(/"/g, '""').replace(/\n/g, ' ').replace(/\r/g, ' ') + '"';
    };

    const csvData = dataFiltrada.map(t => ({
      TICKET: t.codigoTicket,
      DNI: t.dniCiudadano,
      CIUDADANO: t.nombreCiudadano,
      AREA: t.nombreArea,
      ESTADO: t.estado,
      FECHA: (t.fechaHoraCreacion || t.fechaCreacion || '').replace('T', ' '),
      INICIO_ATENCION: (t.horaInicioAtencion || '').replace('T', ' '),
      FIN_ATENCION: (t.horaFinAtencion || '').replace('T', ' ')
    }));

    if (csvData.length === 0) return;
    const headers = Object.keys(csvData[0]);
    const csvContent = "\uFEFF" + headers.join(";") + "\n"
      + csvData.map(row => Object.values(row).map(v => esc(v)).join(";")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Inteligencia_Municipal_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  abrirModalGestionTickets() {
      this.showModalGestionTickets = true;
      this.buscarTicketsAuditoria();
  }

  buscarTicketsAuditoria() {
      this.loadingTickets = true;
      this.paginaActualTicket = 0;
      this.service.obtenerTurnosAdmin(0, 150, this.filtroNombreTicket, this.filtroEstadoTicket, this.filtroFechaInicio, this.filtroFechaFin).subscribe({
          next: (res: any) => { this.ticketsMaster = res.data.content; this.loadingTickets = false; },
          error: () => this.loadingTickets = false
      });
  }

  abrirModalEditarTicket(t: any) {
      this.ticketEdicion = { id: t.id, dniCiudadano: t.dniCiudadano, nombreCiudadano: t.nombreCiudadano, areaId: t.areaId };
      this.showModalEditarTicket = true;
      this.cdr.detectChanges();
  }

  guardarCambiosTicket() {
      if (!this.ticketEdicion.nombreCiudadano) {
          this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar el nombre del ciudadano.'});
          return;
      }
      if (!this.ticketEdicion.dniCiudadano) {
          this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe ingresar el DNI/Documento.'});
          return;
      }
      if (!this.ticketEdicion.areaId) {
          this.msg.add({severity:'warn', summary:'Campo requerido', detail:'Debe seleccionar una gerencia.'});
          return;
      }

      this.saving = true;
      this.service.actualizarTurno(this.ticketEdicion.id, this.ticketEdicion).subscribe({
          next: () => {
              this.msg.add({severity:'success', summary:'Ticket OK', detail:'Turno corregido.'});
              this.showModalEditarTicket = false;
              this.abrirModalGestionTickets();
              this.saving = false;
          },
          error: () => this.saving = false
      });
  }

  cancelarTicketAdmin(t: any) {
      this.service.cancelarTurno(t.id).subscribe(() => this.abrirModalGestionTickets());
  }

  ngOnDestroy() { this.refreshSub?.unsubscribe(); }

  refrescarDatos() {
    if (!this.user?.areaId) return;
    this.service.obtenerTurnoActual().subscribe({ next: (res: any) => this.turnoActual = res.data, error: () => this.turnoActual = null });
    this.service.obtenerCola(this.user.areaId).subscribe({
      next: (res: any) => {
        if (res.data.length > this.lastQueueCount) {
            const nuevos = res.data.filter((t: any) => !this.cola.some(c => c.id === t.id));
            nuevos.forEach((t: any) => this.notificarNuevoCiudadano(t.nombreCiudadano));
        }
        this.cola = res.data;
        this.lastQueueCount = res.data.length;
      }
    });
    this.service.obtenerStats(this.user.areaId).subscribe({ next: (res: any) => this.stats = res.data });
  }

  private notificarNuevoCiudadano(nombre?: string) {
      const nombreLimpio = nombre || 'Ciudadano';
      this.msg.add({ severity: 'info', summary: '¡Nuevo Ciudadano!', detail: `${nombreLimpio} en cola.`, icon: 'pi pi-user-plus', life: 8000 });
      if (!this.isMuted) {
          try {
              const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
              audio.volume = 0.4;
              audio.play();
              if ('speechSynthesis' in window) {
                  setTimeout(() => {
                      const msg = new SpeechSynthesisUtterance(`Nuevo ciudadano: ${nombreLimpio}`);
                      msg.lang = 'es-ES';
                      if (this.vocesPremium.length > 0) msg.voice = this.vocesPremium[0];
                      window.speechSynthesis.speak(msg);
                  }, 1000);
              }
          } catch {}
      }
  }

  atenderRapido(message: any) { this.llamarSiguiente(); }

  llamarSiguiente() {
    if (!this.user?.areaId) return;
    this.service.llamarSiguiente(this.user.areaId).subscribe({
      next: (res: any) => {
        this.turnoActual = res.data;
        this.anunciarTurno(res.data);
        this.refrescarDatos();
      },
      error: (err: any) => {
        const msg = err.error?.message || 'No hay más tickets.';
        this.msg.add({severity:'warn', summary: 'Atención', detail: msg});
      }
    });
  }

  llamarTicketPorId(turnoId: number) {
    this.service.llamarTicketEspecifico(turnoId).subscribe({
      next: (res: any) => {
        this.turnoActual = res.data;
        this.anunciarTurno(res.data);
        this.refrescarDatos();
      },
      error: (err: any) => {
        const msg = err.error?.message || 'Error al llamar el ticket.';
        this.msg.add({severity:'warn', summary: 'Atención', detail: msg});
      }
    });
  }

  private anunciarTurno(turno: any) {
    if (this.isMuted || !turno) return;
    try {
      const ticket = turno.codigoTicket || '';
      const nombre = turno.nombreCiudadano || 'Ciudadano';
      const ventanilla = turno.ventanilla ? `, módulo ${turno.ventanilla}` : '';
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(
          `Turno ${ticket}, ${nombre}, por favor acérquese a su ventanilla${ventanilla}`
        );
        utterance.lang = 'es-PE';
        utterance.rate = 0.9;
        utterance.pitch = 1.0;
        if (this.vocesPremium.length > 0) utterance.voice = this.vocesPremium[0];
        window.speechSynthesis.speak(utterance);
      }
    } catch {}
  }

  rellamarTurno() {
    if (!this.turnoActual) return;
    this.anunciarTurno(this.turnoActual);
    this.service.rellamarTurno(this.turnoActual.id).subscribe({
      next: () => this.msg.add({severity:'success', summary:'Re-llamado', detail: `${this.turnoActual?.codigoTicket} anunciado nuevamente`}),
      error: (err: any) => {
        const msg = err.error?.message || 'Error al re-llamar el ticket.';
        this.msg.add({severity:'warn', summary: 'Atención', detail: msg});
      }
    });
  }

  cerrarModalPersonal() {
    this.showModalPersonal = false;
    this.cdr.detectChanges();
  }

  finalizarAtencion() {
    if (!this.turnoActual) return;
    this.service.finalizarAtencion(this.turnoActual.id).subscribe(() => { this.turnoActual = null; this.refrescarDatos(); });
  }

  cancelarAtencion() {
    if (!this.turnoActual) return;
    this.service.cancelarTurno(this.turnoActual.id).subscribe(() => { this.turnoActual = null; this.refrescarDatos(); });
  }

  regresarACola() {
    if (!this.turnoActual) return;
    this.service.regresarACola(this.turnoActual.id).subscribe(() => { this.turnoActual = null; this.refrescarDatos(); });
  }

  abrirReporteAtenciones() {
    if (!this.user?.id) return;
    this.service.obtenerReporteAtenciones(this.user.id, this.fechaInicioReporte, this.fechaFinReporte).subscribe(res => {
        if (res.success) {
            this.reporteAtenciones = res.data;
            this.showModalReporteAtenciones = true;
        } else {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el reporte' });
        }
    });
  }

  cargarReporteAtenciones() {
    if (!this.user?.id) return;
    this.service.obtenerReporteAtenciones(this.user.id, this.fechaInicioReporte, this.fechaFinReporte).subscribe(res => {
        if (res.success) {
            this.reporteAtenciones = res.data;
        } else {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo cargar el reporte' });
        }
    });
  }

  resetearFiltrosReporte(dt: any) {
    this.fechaInicioReporte = '';
    this.fechaFinReporte = '';
    if (dt) {
      dt.filterGlobal('', 'contains');
    }
    this.cargarReporteAtenciones();
  }

  abrirModalCampanas() {
    this.showModalCampanas = true;
    this.showCampanaForm = true; 
    this.cargarCampanas();
    this.cargarPantallasParaModal();
    this.selectedFile = null;
    this.selectedPantallas = [];
    this.uploadType = 'file';
    this.uploadProgress = 0;
    this.campanaForm = { titulo: '', subtitulo: '', url: '', tipo: 'video', activo: true, isGlobal: true, duracion: 30 };
  }

  cargarCampanas() {
    this.service.obtenerCampanas().subscribe(res => this.campanasList = res);
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      if (file.type.startsWith('video/')) {
          this.campanaForm.tipo = 'video';
          
          const videoNode = document.createElement('video');
          videoNode.preload = 'metadata';
          videoNode.onloadedmetadata = () => {
              window.URL.revokeObjectURL(videoNode.src);
              const duration = Math.round(videoNode.duration);
              if (duration > 0) {
                  this.campanaForm.duracion = duration;
                  this.cdr.detectChanges();
              }
          };
          videoNode.src = URL.createObjectURL(file);
      }
      if (file.type.startsWith('image/')) this.campanaForm.tipo = 'image';
    }
  }

  getFormattedDuration(): string {
    const totalSegundos = this.campanaForm.duracion || 0;
    const minutos = Math.floor(totalSegundos / 60);
    const segundos = totalSegundos % 60;
    if (minutos > 0) {
        return `${minutos}m ${segundos}s`;
    }
    return `${segundos}s`;
  }

  guardarCampana() {
    if (!this.campanaForm) return;
    const form = this.campanaForm;
    if (!form.titulo || (this.uploadType === 'file' && !this.selectedFile) || (this.uploadType === 'url' && !form.url)) {
      this.messageService.add({ severity: 'warn', summary: 'Campos requeridos', detail: 'Debe completar los campos obligatorios' });
      return;
    }
    
    const tienePantallas = this.selectedPantallas && this.selectedPantallas.length > 0;
    const esGlobal = !tienePantallas;
    
    this.saving = true;

    if (this.uploadType === 'file' && this.selectedFile) {
        const formData = new FormData();
        formData.append('titulo', form.titulo || '');
        formData.append('subtitulo', form.subtitulo || '');
        formData.append('tipo', form.tipo || 'video');
        formData.append('archivo', this.selectedFile);
        formData.append('isGlobal', String(esGlobal));
        formData.append('duracion', String(form.duracion || 30));
        
        if (tienePantallas) {
            this.selectedPantallas.forEach(id => formData.append('pantallaIds', id.toString()));
        }

        this.uploadProgress = 1;
        this.service.subirArchivoCampana(formData).subscribe({
            next: (event: any) => {
                if (event.type === HttpEventType.UploadProgress) {
                    if (event.total) {
                        this.uploadProgress = Math.round((100 * event.loaded) / event.total);
                    }
                } else if (event.type === HttpEventType.Response) {
                    this.uploadProgress = 100;
                    setTimeout(() => this.finalizarGuardado(), 500);
                }
            },
            error: (err: any) => {
                this.errorGuardado();
            }
        });
    } else {
        if (!form.url) {
            this.messageService.add({ severity: 'warn', summary: 'URL requerida', detail: 'Debe ingresar un enlace de YouTube o video' });
            this.saving = false;
            return;
        }
        form.url = form.url.trim();
        
        form.isGlobal = esGlobal;
        const pantallaIds = tienePantallas ? this.selectedPantallas : undefined;
        
        this.service.guardarCampana(form, pantallaIds).subscribe({
            next: () => this.finalizarGuardado(),
            error: () => this.errorGuardado()
        });
    }
  }

  getYoutubeId(url: string): string {
    if (!url) return '';
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/|live\/|.*[&?]v=))([^#&?]*)/);
    const id = (match && match[1]) ? match[1].substring(0, 11) : '';
    return id.length === 11 ? id : '';
  }

  private finalizarGuardado() {
    this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Campaña publicada correctamente' });
    this.cargarCampanas();
    this.campanaForm = { titulo: '', subtitulo: '', url: '', tipo: 'video', activo: true, isGlobal: true };
    this.selectedFile = null;
    this.selectedPantallas = [];
    this.uploadType = 'file'; 
    this.uploadProgress = 0;
    this.saving = false;
    this.showCampanaForm = false;
    this.pendingScrollToBottom = true;
    this.cdr.detectChanges();
  }

  obtenerNombresPantallas(pantallas: any[]): string {
    if (!pantallas || pantallas.length === 0) return 'Ninguna pantalla';
    return pantallas.map(p => p.nombre).join(', ');
  }

  private errorGuardado() {
    this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar la campaña' });
    this.uploadProgress = 0;
    this.saving = false;
  }

  eliminarCampana(id: number) {
    if (confirm('¿Está seguro de eliminar esta campaña?')) {
      this.service.eliminarCampana(id).subscribe(() => {
        this.messageService.add({ severity: 'success', summary: 'Eliminado', detail: 'Campaña eliminada' });
        this.cargarCampanas();
      });
    }
  }

  cambiarEstadoCampana(camp: any) {
    const nuevoEstado = !camp.activo;
    this.service.cambiarEstadoCampana(camp.id, nuevoEstado).subscribe({
      next: () => {
        camp.activo = nuevoEstado;
        this.messageService.add({ severity: 'success', summary: 'Actualizado', detail: nuevoEstado ? 'Campaña visible en TV' : 'Campaña oculta en TV' });
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo actualizar el estado' });
      }
    });
  }

  proyectarMonitor(campanaId: number) {
    if (!this.user?.ventanilla) {
        this.showModalLanzarManual = true;
        this.tempCampanaId = campanaId;
        this.cdr.detectChanges();
        return;
    }

    const v = this.user.ventanilla;
    const monitor = this.pantallas.find(p => p.nombre?.toLowerCase().includes(`ventanilla ${v}`) || p.nombre?.toLowerCase().includes(`módulo ${v}`));

    if (!monitor) {
      this.messageService.add({ severity: 'error', summary: 'Monitor no hallado', detail: `No se encontró monitor para Ventanilla ${v}. Usa selección manual.` });
      this.showModalLanzarManual = true;
      this.tempCampanaId = campanaId;
      this.cdr.detectChanges();
      return;
    }

    this.lanzarAPantalla(monitor.id, campanaId);
  }

  showModalLanzarManual = false;
  tempCampanaId: number | null = null;

  lanzarAPantalla(pantallaId: number, campanaId: number) {
    this.service.proyectarCampana(pantallaId, campanaId).subscribe({
        next: () => {
            this.messageService.add({ severity: 'success', summary: 'Casting Iniciado', detail: 'El contenido se ha enviado al monitor.' });
            this.showModalLanzarManual = false;
        },
        error: () => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo proyectar la campaña en el monitor seleccionado.' });
        }
    });
  }

  liberarAPantalla(pantallaId: number) {
    this.service.liberarPantalla(pantallaId).subscribe(() => {
        this.messageService.add({ severity: 'info', summary: 'Pantalla Liberada', detail: 'El monitor ha vuelto a su rotación normal.' });
        this.showModalLanzarManual = false;
    });
  }

  seleccionarDestinoManual(p: any) {
    if (this.tempCampanaId === -1) {
        this.liberarAPantalla(p.id);
    } else if (this.tempCampanaId !== null) {
        this.lanzarAPantalla(p.id, this.tempCampanaId);
    }
  }

  liberarMonitor() {
    if (!this.user?.ventanilla) {
        this.showModalLanzarManual = true;
        this.tempCampanaId = -1;
        this.cdr.detectChanges();
        return;
    }
    const v = this.user.ventanilla;
    const monitor = this.pantallas.find(p => p.nombre?.toLowerCase().includes(`ventanilla ${v}`) || p.nombre?.toLowerCase().includes(`módulo ${v}`));

    if (monitor) {
      this.service.liberarPantalla(monitor.id).subscribe(() => {
        this.messageService.add({ severity: 'info', summary: 'Pantalla Liberada', detail: 'El monitor ha vuelto a su rotación normal.' });
      });
    }
  }

  abrirModalEmpresa() {
    this.showModalEmpresa = true;
    this.cdr.detectChanges();
    this.service.obtenerEmpresa().subscribe({
      next: (res) => {
        if (res) {
          this.empresaForm = { ...res };
        } else {
          this.empresaForm = { ruc: '', razonSocial: '', direccion: '', telefonoSoporte: '', logo: '', logotipo: '' };
        }
        this.cdr.detectChanges();
      },
      error: () => {
        this.empresaForm = { ruc: '', razonSocial: '', direccion: '', telefonoSoporte: '', logo: '', logotipo: '' };
      }
    });
  }

  onFileChange(event: any, field: 'logo' | 'logotipo') {
    const file = event.target.files[0];
    if (file) {
      this.empresaForm[field + 'FileName'] = file.name;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.empresaForm[field] = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  guardarEmpresa() {
    if (!this.empresaForm.ruc || !this.empresaForm.razonSocial) {
      this.messageService.add({ severity: 'warn', summary: 'Campos requeridos', detail: 'Por favor complete RUC y Razón Social' });
      return;
    }

    this.saving = true;
    this.service.guardarEmpresa(this.empresaForm).subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: 'Empresa actualizada correctamente' });
        this.empresaForm = { ...res };
        this.empresa = { ...res };
        this.showModalEmpresa = false;
        this.saving = false;
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo guardar la empresa' });
        this.saving = false;
      }
    });
  }

  logout() { this.auth.logout(); this.router.navigate(['/login']); }
}

