import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { AtencionService } from '../../core/services/atencion.service';

// PrimeNG
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { MessageService } from 'primeng/api';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    InputTextModule, 
    PasswordModule, 
    ButtonModule, 
    ToastModule,
    DialogModule
  ],
  providers: [MessageService],
  template: `
    <div class="h-screen w-full flex items-center justify-center relative font-sans overflow-hidden p-4 sm:p-0">
      
      <!-- BACKGROUND IMAGEN INMERSIVA -->
      <div class="fixed inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1449824913935-59a10b8d2000?auto=format&fit=crop&q=80&w=2000" 
               alt="Background" 
               class="w-full h-full object-cover scale-110" />
          <div class="absolute inset-0 bg-white/45 dark:bg-slate-950/45 backdrop-blur-[5px]"></div>
          <div class="absolute inset-0 bg-gradient-to-br from-blue-100/60 via-slate-100/40 to-slate-200/60 dark:from-blue-950/60 dark:via-slate-900/40 dark:to-slate-900/60"></div>
      </div>

      <p-toast></p-toast>
  
       <!-- CONTENEDOR DEEP GLASS -->
      <div class="w-full max-w-5xl h-full sm:h-[700px] bg-white/70 dark:bg-slate-900/40 backdrop-blur-2xl sm:rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.15)] dark:shadow-[0_50px_100px_-20px_rgba(0,0,0,0.8)] border border-slate-200 dark:border-white/10 flex flex-col lg:flex-row overflow-hidden relative z-10">
        
        <!-- LADO DINÁMICO: FORMULARIO -->
        <div class="w-full lg:w-[55%] flex flex-col items-center justify-center p-10 sm:p-16 bg-white/30 dark:bg-white/5 z-20 transition-all duration-500 relative">
            
            <div class="w-full max-w-sm flex flex-col items-center">
                <h1 class="text-4xl md:text-5xl font-black text-slate-800 dark:text-white mb-8 tracking-tighter uppercase drop-shadow-2xl text-center">
                    {{ isRegisterMode ? 'Crear' : 'Iniciar' }} <span class="text-emerald-600 dark:text-emerald-400">{{ isRegisterMode ? 'Cuenta' : 'Sesión' }}</span>
                </h1>

                <p class="text-slate-500 dark:text-white/40 text-[10px] font-black uppercase tracking-[0.4em] mb-10 text-center mt-4">
                    {{ isRegisterMode ? 'completa tus datos para el registro' : 'utiliza tu correo municipal' }}
                </p>

                <!-- FORMULARIO -->
                <form class="w-full space-y-6" (ngSubmit)="onSubmit()">
                    
                    <div class="space-y-4">
                        @if (isRegisterMode) {
                            <div class="relative group">
                                <input type="text" pInputText [(ngModel)]="registerData.nombreCompleto" name="nombreCompleto" placeholder="Nombre Completo"
                                       class="w-full !p-5 !bg-slate-100/80 dark:!bg-black/40 !border-2 !border-slate-200 dark:!border-white/5 !rounded-[1.25rem] !text-slate-800 dark:!text-white !font-medium focus:!border-emerald-500 focus:!bg-white dark:focus:!bg-black/60 transition-all outline-none shadow-inner"/>
                                <i class="pi pi-user absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/20 group-focus-within:text-emerald-400 transition-colors"></i>
                            </div>

                            <div class="relative group">
                                <input type="text" pInputText [(ngModel)]="registerData.email" name="regEmail" placeholder="Correo electrónico"
                                       class="w-full !p-5 !bg-slate-100/80 dark:!bg-black/40 !border-2 !border-slate-200 dark:!border-white/5 !rounded-[1.25rem] !text-slate-800 dark:!text-white !font-medium focus:!border-emerald-500 focus:!bg-white dark:focus:!bg-black/60 transition-all outline-none shadow-inner"/>
                                <i class="pi pi-envelope absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/20 group-focus-within:text-emerald-400 transition-colors"></i>
                            </div>

                            <div class="relative group password-container">
                                <p-password [(ngModel)]="registerData.password" name="regPassword" [toggleMask]="true" [feedback]="true"
                                            placeholder="Contraseña" styleClass="w-full"
                                            inputStyleClass="w-full !p-5 !bg-slate-100/80 dark:!bg-black/40 !border-2 !border-slate-200 dark:!border-white/5 !rounded-[1.25rem] !text-slate-800 dark:!text-white !font-medium focus:!border-emerald-500 focus:!bg-white dark:focus:!bg-black/60 transition-all outline-none shadow-inner"></p-password>
                            </div>
                        } @else {
                            <div class="relative group">
                                <input type="text" pInputText [(ngModel)]="loginCredentials.email" name="loginEmail" placeholder="Correo electrónico"
                                       class="w-full !p-5 !bg-slate-100/80 dark:!bg-black/40 !border-2 !border-slate-200 dark:!border-white/5 !rounded-[1.25rem] !text-slate-800 dark:!text-white !font-medium focus:!border-emerald-500 focus:!bg-white dark:focus:!bg-black/60 transition-all outline-none shadow-inner"/>
                                <i class="pi pi-envelope absolute right-5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-white/20 group-focus-within:text-emerald-400 transition-colors"></i>
                            </div>

                            <div class="relative group password-container">
                                <p-password [(ngModel)]="loginCredentials.password" name="loginPassword" [toggleMask]="true" [feedback]="false"
                                            placeholder="Contraseña" styleClass="w-full"
                                            inputStyleClass="w-full !p-5 !bg-slate-100/80 dark:!bg-black/40 !border-2 !border-slate-200 dark:!border-white/5 !rounded-[1.25rem] !text-slate-800 dark:!text-white !font-medium focus:!border-emerald-500 focus:!bg-white dark:focus:!bg-black/60 transition-all outline-none shadow-inner"></p-password>
                            </div>
                        }
                    </div>

                    @if (!isRegisterMode) {
                        <div class="text-right">
                            <button type="button" (click)="olvidastePassword()" 
                                    class="bg-transparent border-none p-0 text-emerald-600 dark:text-emerald-400/80 text-[11px] font-black hover:text-emerald-500 hover:scale-105 active:scale-95 transition-all uppercase tracking-[0.2em] cursor-pointer outline-none relative z-30 drop-shadow-md">
                                ¿Olvidaste tu contraseña?
                            </button>
                        </div>
                    }

                    <button pButton pRipple type="submit" [label]="isRegisterMode ? 'REGISTRAR MI CUENTA' : 'INGRESAR AL SISTEMA'" [loading]="loading"
                            class="w-full !p-7 !text-xs !rounded-[1.5rem] !bg-emerald-600 !border-none shadow-[0_20px_50px_-10px_rgba(16,185,129,0.3)] dark:shadow-[0_20px_50px_-10px_rgba(16,185,129,0.5)] hover:!bg-emerald-500 hover:!shadow-[0_25px_60px_-5px_rgba(16,185,129,0.7)] hover:-translate-y-1 transition-all font-black text-white tracking-[0.3em] uppercase relative z-30"></button>

                    <div class="lg:hidden pt-8 text-center">
                        <button type="button" pButton [label]="isRegisterMode ? 'INICIAR SESIÓN' : 'REGISTRARSE'" (click)="toggleMode()"
                                class="!p-button-text !text-emerald-600 dark:!text-emerald-400 !text-[10px] !font-black uppercase tracking-widest relative z-30"></button>
                    </div>
                </form>
            </div>
        </div>

        <!-- LADO DERECHO: PANEL BIENVENIDA -->
        <div class="hidden lg:flex w-[45%] bg-emerald-50/80 dark:bg-emerald-900/40 backdrop-blur-3xl flex-col items-center justify-center p-16 text-center text-slate-800 dark:text-white relative border-l border-slate-200 dark:border-white/10 transition-all duration-700 overflow-hidden">
            <div class="absolute -bottom-32 -right-32 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px]"></div>

            <div class="relative z-20 w-full">
                <!-- LOGO DE LA EMPRESA EN EL PANEL DERECHO -->
                <div class="max-h-[100px] flex items-center justify-center mb-10 mx-auto select-none">
                    <div *ngIf="empresa?.logo" class="bg-white/70 dark:bg-white/40 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-slate-200 dark:border-white/20 flex items-center justify-center">
                        <img [src]="empresa.logo" alt="Logo" class="max-h-[60px] w-auto object-contain" />
                    </div>
                    <div *ngIf="!empresa?.logo && empresa?.logotipo" class="bg-white/70 dark:bg-white/40 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-slate-200 dark:border-white/20 flex items-center justify-center">
                        <img [src]="empresa.logotipo" alt="Logotipo" class="max-h-[60px] w-auto object-contain" />
                    </div>
                    <div *ngIf="!empresa?.logo && !empresa?.logotipo" class="w-24 h-24 bg-slate-100 dark:bg-white/10 rounded-[2.5rem] flex items-center justify-center border-2 border-slate-200 dark:border-white/20 shadow-2xl backdrop-blur-md">
                        <i class="pi pi-building text-5xl text-slate-700 dark:text-white drop-shadow-lg"></i>
                    </div>
                </div>

                <h2 class="text-5xl font-black mb-8 tracking-tighter uppercase drop-shadow-2xl leading-none text-slate-800 dark:text-white">
                    {{ isRegisterMode ? '¡Bienvenido' : 'Centro de' }} <span class="text-emerald-600 dark:text-emerald-400">{{ isRegisterMode ? 'Colega!' : 'Control' }}</span>
                </h2>
                <p class="text-slate-500 dark:text-white/40 font-black text-xs mb-14 leading-relaxed uppercase tracking-[0.2em] px-4">
                    {{ isRegisterMode ? 'Si ya formas parte del equipo, inicia sesión para continuar con tu gestión municipal estratégica.' : 'Portal oficial de acceso para funcionarios municipales. Ingrese sus credenciales para gestionar el sistema.' }}
                </p>
                
                <button (click)="toggleMode()" type="button"
                        class="w-full max-w-[280px] p-6 rounded-[2rem] bg-slate-100 dark:bg-white/5 border-2 border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-black text-xs tracking-[0.3em] hover:bg-emerald-600 dark:hover:bg-white hover:text-white dark:hover:text-slate-900 transition-all shadow-2xl uppercase cursor-pointer relative z-30">
                    {{ isRegisterMode ? 'INICIAR SESIÓN' : 'REGISTRARSE' }}
                </button>

                <button (click)="regresar()" type="button"
                        class="mt-16 flex items-center gap-4 mx-auto text-slate-400 dark:text-white/30 hover:text-slate-700 dark:hover:text-white transition-all cursor-pointer group bg-transparent border-none p-0 outline-none relative z-30">
                    <i class="pi pi-arrow-left group-hover:-translate-x-2 transition-transform text-xs"></i>
                    <span class="text-[10px] font-black uppercase tracking-[0.4em]">Panel de Inicio</span>
                </button>
            </div>
        </div>

      </div>

      <!-- MODAL OLVIDE MI CONTRASEÑA -->
      <p-dialog [visible]="showModalOlvide" (visibleChange)="showModalOlvide = $event" (onHide)="showModalOlvide = false" [modal]="true" [draggable]="false" [resizable]="false" 
                header="Asistencia de Seguridad" [style]="{width: '450px'}" 
                styleClass="custom-olvide-dialog">
          <div class="flex flex-col items-center justify-center text-center p-4 space-y-6">
              <div class="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
                  <i class="pi pi-lock text-3xl"></i>
              </div>
              <h3 class="text-xl font-black text-slate-800 dark:text-white uppercase tracking-tight leading-none">Soporte de Recuperación</h3>
              <p class="text-slate-500 dark:text-white/60 font-medium text-xs leading-relaxed max-w-sm">
                  Para restablecer tu contraseña, por favor contacta con la Oficina de Tecnologías de la Información o con el Administrador del Sistema. Ellos te proporcionarán una nueva clave de acceso de manera segura.
              </p>
              <div class="flex gap-4 mt-4 w-full justify-center">
                  <a *ngIf="empresa?.telefonoSoporte" [href]="getWhatsAppLink()" target="_blank" 
                     class="px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl border-none cursor-pointer transition-all shadow-lg active:scale-95 no-underline flex items-center gap-2">
                      <i class="pi pi-whatsapp text-lg"></i> Contactar
                  </a>
                  <button type="button" (click)="cerrarModal()" 
                          class="px-6 py-3.5 bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20 text-slate-700 dark:text-white text-[10px] font-black uppercase tracking-widest rounded-2xl border-none cursor-pointer transition-all active:scale-95">
                      Cerrar
                  </button>
              </div>
          </div>
      </p-dialog>

    </div>
  `,
  styles: [`
    :host ::ng-deep .p-password input { width: 100% !important; }
    :host ::ng-deep .p-toast { z-index: 9999; }
    :host ::ng-deep .p-toast .p-toast-message {
        background: rgba(255, 255, 255, 0.95) !important;
        backdrop-filter: blur(20px) !important;
        border: 1px solid rgba(16, 185, 129, 0.2) !important;
        border-radius: 20px !important;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.08) !important;
    }
    .dark-mode :host ::ng-deep .p-toast .p-toast-message {
        background: rgba(15, 23, 42, 0.6) !important;
        border: 1px solid rgba(16, 185, 129, 0.3) !important;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5) !important;
    }
    :host ::ng-deep .p-toast .p-toast-message .p-toast-message-content {
        color: #1e293b !important;
    }
    .dark-mode :host ::ng-deep .p-toast .p-toast-message .p-toast-message-content {
        color: white !important;
    }
    :host ::ng-deep .p-toast .p-toast-message .p-toast-summary {
        font-weight: 900 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.1em !important;
        color: #10b981 !important;
    }
    :host ::ng-deep .p-toast .p-toast-message .p-toast-detail {
        font-weight: 500 !important;
        color: rgba(30, 41, 59, 0.8) !important;
    }
    .dark-mode :host ::ng-deep .p-toast .p-toast-message .p-toast-detail {
        color: rgba(255, 255, 255, 0.8) !important;
    }
    :host ::ng-deep .p-toast .p-toast-icon-close {
        color: #1e293b !important;
    }
    .dark-mode :host ::ng-deep .p-toast .p-toast-icon-close {
        color: white !important;
    }
    .stagger-2 { animation-delay: 0.2s; }
    .password-container ::ng-deep .p-password-input {
        background: rgba(0,0,0,0.02) !important;
        border: 2px solid rgba(0,0,0,0.08) !important;
        padding: 1.25rem !important;
        border-radius: 1.25rem !important;
        color: #0f172a !important;
        font-family: inherit !important;
    }
    .dark-mode .password-container ::ng-deep .p-password-input {
        background: rgba(0,0,0,0.4) !important;
        border: 2px solid rgba(255,255,255,0.05) !important;
        color: white !important;
    }
    .password-container ::ng-deep .p-password-input:focus {
        border-color: #10b981 !important;
    }
    :host ::ng-deep .custom-olvide-dialog {
        background: rgba(255, 255, 255, 0.95) !important;
        backdrop-filter: blur(30px) !important;
        border: 1px solid rgba(0, 0, 0, 0.08) !important;
        border-radius: 2.5rem !important;
        box-shadow: 0 40px 120px -20px rgba(0,0,0,0.15) !important;
    }
    .dark-mode :host ::ng-deep .custom-olvide-dialog {
        background: rgba(15, 23, 42, 0.8) !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        box-shadow: 0 40px 120px -20px rgba(0,0,0,0.9) !important;
    }
    :host ::ng-deep .custom-olvide-dialog .p-dialog-header {
        background: transparent !important;
        border-bottom: none !important;
        color: #1e293b !important;
        font-family: inherit !important;
    }
    .dark-mode :host ::ng-deep .custom-olvide-dialog .p-dialog-header {
        color: white !important;
    }
    :host ::ng-deep .custom-olvide-dialog .p-dialog-title {
        font-weight: 900 !important;
        text-transform: uppercase !important;
        letter-spacing: 0.1em !important;
        font-size: 11px !important;
        color: #10b981 !important;
    }
    :host ::ng-deep .custom-olvide-dialog .p-dialog-header-icons .p-dialog-header-icon {
        color: #1e293b !important;
        border-radius: 12px !important;
    }
    .dark-mode :host ::ng-deep .custom-olvide-dialog .p-dialog-header-icons .p-dialog-header-icon {
        color: white !important;
    }
    :host ::ng-deep .custom-olvide-dialog .p-dialog-content {
        background: transparent !important;
    }
  `]
})
export class LoginComponent implements OnInit {
  showModalOlvide = false;
  private authService = inject(AuthService);
  private usuarioService = inject(UsuarioService);
  private router = inject(Router);
  private msg = inject(MessageService);
  private service = inject(AtencionService);

  empresa: any = null;

  ngOnInit() {
    this.service.obtenerEmpresaPublico().subscribe({
      next: (res) => this.empresa = res,
      error: (err) => console.error("Error cargando empresa:", err)
    });
  }

  isRegisterMode = false;
  loading = false;

  loginCredentials = { email: '', password: '' };
  registerData = { 
    nombreCompleto: '', 
    email: '', 
    password: '',
    rol: 'FUNCIONARIO'
  };

  toggleMode() {
    this.isRegisterMode = !this.isRegisterMode;
  }

  onSubmit() {
    if (this.isRegisterMode) {
      this.onRegister();
    } else {
      this.onLogin();
    }
  }

  onLogin() {
    if (!this.loginCredentials.email || !this.loginCredentials.password) {
      this.msg.add({severity:'warn', summary:'Requerido', detail:'Por favor ingrese sus credenciales'});
      return;
    }

    this.loading = true;
    this.authService.login(this.loginCredentials).subscribe({
      next: () => {
        this.loading = false;
        this.msg.add({severity:'success', summary:'Bienvenido', detail:'Inicio de sesión exitoso'});
        setTimeout(() => this.router.navigate(['/funcionario']), 1000);
      },
      error: () => {
        this.loading = false;
        this.msg.add({severity:'error', summary:'Error', detail:'Email o contraseña incorrectos'});
      }
    });
  }

  onRegister() {
    if (!this.registerData.nombreCompleto || !this.registerData.email || !this.registerData.password) {
      this.msg.add({severity:'warn', summary:'Requerido', detail:'Complete todos los campos'});
      return;
    }

    if (this.registerData.password.length < 6) {
      this.msg.add({severity:'warn', summary:'Seguridad', detail:'La contraseña debe tener al menos 6 caracteres'});
      return;
    }

    this.loading = true;
    this.usuarioService.crear(this.registerData).subscribe({
      next: () => {
        this.loading = false;
        this.msg.add({severity:'success', summary:'¡Éxito!', detail:'Usuario creado. Ahora puede iniciar sesión'});
        this.isRegisterMode = false;
      },
      error: (err) => {
        this.loading = false;
        const errMsg = err.error?.message || 'Error al crear el usuario';
        this.msg.add({severity:'error', summary:'Error', detail: errMsg});
      }
    });
  }

  olvidastePassword() {
    this.showModalOlvide = true;
  }

  regresar() {
    this.router.navigate(['/']);
  }

  cerrarModal() {
    this.showModalOlvide = false;
  }

  getWhatsAppLink(): string {
    if (!this.empresa?.telefonoSoporte) return '#';
    // Remove any non-numeric characters (spaces, +, dashes, etc)
    const cleanNumber = this.empresa.telefonoSoporte.replace(/\D/g, '');
    const text = 'Hola, necesito ayuda para restablecer mi contraseña en el sistema municipal.';
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`;
  }
}
