import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { BadgeModule } from 'primeng/badge';
import { TagModule } from 'primeng/tag';
import { PasswordModule } from 'primeng/password';
import { MessageService } from 'primeng/api';
import { 
  LucideAngularModule, 
  ArrowLeft, 
  User, 
  Mail, 
  Calendar, 
  Clock, 
  PenTool, 
  Trash, 
  ShieldAlert, 
  Check, 
  X, 
  Camera, 
  Save, 
  LogOut, 
  Heart, 
  Bookmark, 
  Sparkles, 
  Lock, 
  Shield,
  MessageSquare,
  Share2,
  Upload
} from 'lucide-angular';
import { AuthService } from '../../core/servicios/auth.service';
import { PublicacionService } from '../../core/servicios/publicacion.service';
import { GuardadoService } from '../../core/services/guardado.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    ButtonModule,
    InputTextModule,
    TextareaModule,
    ToastModule,
    DialogModule,
    TooltipModule,
    BadgeModule,
    TagModule,
    PasswordModule,
    LucideAngularModule
  ],
  providers: [MessageService],
  templateUrl: './profile.html',
  styleUrl: './profile.css'
})
export class Profile implements OnInit {
  userId: number | null = null;          // ID del usuario logueado
  perfilId: number | null = null;        // ID del perfil que se está visualizando
  esMiPerfil = true;                     // True si ve su propio perfil, False si ve a otro

  usuario: any = null;
  loading = true;
  guardando = false;

  // Tabs
  activeTab: 'historias' | 'guardados' | 'editar' | 'seguridad' = 'historias';

  // Estadísticas y contenido
  misHistorias: any[] = [];
  historiasGuardadas: any[] = [];
  totalGuardados = 0;


  // Formulario de edición
  editNombre = '';
  editBiografia = '';
  editFotoPerfil = '';
  
  // Cambio de contraseña
  passwordActual = '';
  nuevaPassword = '';
  confirmarPassword = '';

  // Eliminación de cuenta
  displayDeleteDialog = false;
  confirmacionPassword = '';
  isDeleting = false;

  // Avatares predefinidos sugeridos
  avataresSugeridos: string[] = [
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'
  ];

  // Iconos Lucide
  readonly ArrowLeftIcon = ArrowLeft;
  readonly UserIcon = User;
  readonly MailIcon = Mail;
  readonly CalendarIcon = Calendar;
  readonly ClockIcon = Clock;
  readonly PenIcon = PenTool;
  readonly TrashIcon = Trash;
  readonly ShieldAlertIcon = ShieldAlert;
  readonly CheckIcon = Check;
  readonly XIcon = X;
  readonly CameraIcon = Camera;
  readonly SaveIcon = Save;
  readonly LogOutIcon = LogOut;
  readonly HeartIcon = Heart;
  readonly BookmarkIcon = Bookmark;
  readonly SparklesIcon = Sparkles;
  readonly LockIcon = Lock;
  readonly ShieldIcon = Shield;
  readonly MessageSquareIcon = MessageSquare;
  readonly ShareIcon = Share2;
  readonly UploadIcon = Upload;

  // Carga de fotos desde explorador de archivos
  subiendoFoto = false;
  archivoSeleccionado: File | null = null;
  nombreArchivoSeleccionado = '';
  tamanoArchivoSeleccionado = '';
  isDragging = false;
  metodoAvatar: 'archivo' | 'url' | 'preset' = 'archivo';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private authService: AuthService,
    private publicacionService: PublicacionService,
    private guardadoService: GuardadoService,
    private messageService: MessageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (typeof window !== 'undefined') {
      if (!this.authService.isLoggedIn()) {
        this.router.navigate(['/login']);
        return;
      }
      if (window.sessionStorage) {
        const storedId = sessionStorage.getItem('user_id');
        if (storedId && !isNaN(Number(storedId))) {
          this.userId = Number(storedId);
        }
      }
    }

    this.route.params.subscribe(params => {
      const paramId = params['id'];
      if (paramId && !isNaN(Number(paramId))) {
        this.perfilId = Number(paramId);
      } else {
        this.perfilId = null;
      }
      this.inicializarPerfil();
    });

    this.route.queryParams.subscribe(params => {
      if (params['tab'] && ['historias', 'guardados', 'editar', 'seguridad'].includes(params['tab'])) {
        this.activeTab = params['tab'] as any;
      }
    });
  }

  inicializarPerfil(): void {
    // Si no hay id en la URL, se asume que ve su propio perfil
    if (!this.perfilId) {
      this.perfilId = this.userId;
      this.esMiPerfil = true;
    } else {
      this.esMiPerfil = (this.perfilId === this.userId);
      // Si está viendo el perfil de otro, no puede estar en editar ni seguridad
      if (!this.esMiPerfil && (this.activeTab === 'editar' || this.activeTab === 'seguridad')) {
        this.activeTab = 'historias';
      }
    }

    if (!this.userId && this.esMiPerfil) {
      const activeUser = typeof window !== 'undefined' && window.sessionStorage ? sessionStorage.getItem('active_username') : null;
      if (activeUser) {
        this.loading = true;
        this.authService.getUsuarios().subscribe({
          next: (usuarios) => {
            const found = usuarios.find((u: any) => u.username?.toLowerCase() === activeUser.toLowerCase());
            if (found && found.id_usuario) {
              this.userId = found.id_usuario;
              this.perfilId = found.id_usuario;
              if (typeof window !== 'undefined' && window.sessionStorage) {
                sessionStorage.setItem('user_id', String(found.id_usuario));
              }
              this.cargarDatosPerfil();
              this.cargarHistoriasPerfil();
              this.cargarEstadisticas();
            } else {
              this.router.navigate(['/login']);
            }
          },
          error: () => this.router.navigate(['/login'])
        });
        return;
      } else {
        this.router.navigate(['/login']);
        return;
      }
    }

    this.cargarDatosPerfil();
    this.cargarHistoriasPerfil();
    this.cargarEstadisticas();
  }

  cargarDatosPerfil(): void {
    const idParaCargar = this.perfilId || this.userId;
    if (!idParaCargar) return;
    this.loading = true;
    this.authService.getUsuario(idParaCargar).subscribe({
      next: (data) => {
        this.usuario = data;
        if (this.esMiPerfil) {
          this.editNombre = data.nombre || '';
          this.editBiografia = data.biografia || '';
          this.editFotoPerfil = data.foto_perfil || '';

          if (typeof window !== 'undefined' && window.sessionStorage) {
            if (data.foto_perfil) {
              sessionStorage.setItem('user_photo', data.foto_perfil);
            } else {
              sessionStorage.removeItem('user_photo');
            }
            if (data.username) sessionStorage.setItem('active_username', data.username);
          }
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar perfil:', err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la información del usuario.'
        });
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  cargarHistoriasPerfil(): void {
    const idParaCargar = this.perfilId || this.userId;
    if (!idParaCargar) return;
    // getPublicaciones(idUsuarioContexto, idAutor)
    this.publicacionService.getPublicaciones(this.userId ?? undefined, idParaCargar).subscribe({
      next: (data) => {
        // Si es el propio perfil, puede ver todas sus historias (incluso anónimas creadas por él).
        // Si es el perfil de OTRA persona, NO debe mostrar las que el otro publicó como anónimo
        if (this.esMiPerfil) {
          this.misHistorias = data.filter((p: any) => p.id_usuario === idParaCargar);
        } else {
          this.misHistorias = data.filter((p: any) => p.id_usuario === idParaCargar && p.visibilidad !== 'ANONIMO');
        }
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error al cargar historias:', err)
    });
  }

  cargarEstadisticas(): void {
    const idParaCargar = this.perfilId || this.userId;
    if (!idParaCargar) return;
    this.guardadoService.getGuardadosPorUsuario(idParaCargar).subscribe({
      next: (data) => {
        this.totalGuardados = data.length;
        this.historiasGuardadas = data.map((g: any) => g.publicacion).filter((p: any) => !!p);
        this.cdr.detectChanges();
      },
      error: () => {}
    });
  }


  seleccionarAvatar(url: string): void {
    this.editFotoPerfil = url;
    this.archivoSeleccionado = null;
    this.nombreArchivoSeleccionado = '';
    this.tamanoArchivoSeleccionado = '';
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.procesarArchivo(input.files[0]);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      this.procesarArchivo(event.dataTransfer.files[0]);
    }
  }

  procesarArchivo(file: File): void {
    // 1. Validar formato permitido
    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/jpg'];
    if (!tiposPermitidos.includes(file.type)) {
      this.messageService.add({
        severity: 'error',
        summary: 'Formato no soportado',
        detail: 'Por favor selecciona un archivo de imagen (JPG, PNG, WEBP o GIF).'
      });
      return;
    }

    // 2. Validar tamaño (máximo 5MB)
    const maxMb = 5;
    if (file.size > maxMb * 1024 * 1024) {
      const tamMb = (file.size / (1024 * 1024)).toFixed(1);
      this.messageService.add({
        severity: 'warn',
        summary: 'Imagen muy pesada',
        detail: `Tu archivo pesa ${tamMb}MB. El tamaño máximo permitido es de ${maxMb}MB.`
      });
      return;
    }

    this.archivoSeleccionado = file;
    this.nombreArchivoSeleccionado = file.name;
    this.tamanoArchivoSeleccionado = (file.size / 1024).toFixed(1) + ' KB';

    // 3. Previsualización instantánea antes de subir
    const reader = new FileReader();
    reader.onload = (e) => {
      this.editFotoPerfil = e.target?.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(file);

    // 4. Subida directa al servidor
    this.subiendoFoto = true;
    this.authService.uploadAvatar(file, this.userId ?? undefined).subscribe({
      next: (res) => {
        this.subiendoFoto = false;
        this.editFotoPerfil = res.url;
        if (this.usuario) {
          this.usuario.foto_perfil = res.url;
        }
        if (typeof window !== 'undefined' && window.sessionStorage) {
          sessionStorage.setItem('user_photo', res.url);
        }
        this.messageService.add({
          severity: 'success',
          summary: 'Foto cargada',
          detail: 'Tu imagen ha sido subida y guardada exitosamente.'
        });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.subiendoFoto = false;
        console.error('Error al subir avatar:', err);
        const msg = err.error?.error || 'No se pudo subir la imagen al servidor.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error de subida',
          detail: msg
        });
        this.cdr.detectChanges();
      }
    });
  }

  quitarFoto(): void {
    this.editFotoPerfil = '';
    this.archivoSeleccionado = null;
    this.nombreArchivoSeleccionado = '';
    this.tamanoArchivoSeleccionado = '';
    if (this.usuario) {
      this.usuario.foto_perfil = '';
    }
    if (typeof window !== 'undefined' && window.sessionStorage) {
      sessionStorage.removeItem('user_photo');
    }
    if (this.userId) {
      this.authService.updateUsuario(this.userId, { foto_perfil: '' }).subscribe({
        next: () => {
          this.messageService.add({
            severity: 'info',
            summary: 'Foto eliminada',
            detail: 'Se ha restablecido tu avatar predeterminado.'
          });
          this.cdr.detectChanges();
        }
      });
    }
  }

  guardarPerfil(): void {
    if (!this.userId) return;
    if (!this.editNombre.trim()) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Atención',
        detail: 'El nombre no puede estar vacío.'
      });
      return;
    }

    this.guardando = true;
    const datosActualizados: any = {
      nombre: this.editNombre.trim(),
      biografia: this.editBiografia.trim(),
      foto_perfil: this.editFotoPerfil.trim()
    };

    this.authService.updateUsuario(this.userId, datosActualizados).subscribe({
      next: (res) => {
        this.guardando = false;
        this.usuario = { ...this.usuario, ...res };

        if (typeof window !== 'undefined' && window.sessionStorage) {
          if (res.foto_perfil !== undefined) sessionStorage.setItem('user_photo', res.foto_perfil || '');
          if (res.nombre) sessionStorage.setItem('active_nombre', res.nombre);
        }

        this.messageService.add({
          severity: 'success',
          summary: 'Perfil actualizado',
          detail: 'Tus cambios han sido guardados exitosamente.'
        });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.guardando = false;
        console.error(err);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo actualizar el perfil.'
        });
        this.cdr.detectChanges();
      }
    });
  }

  esPasswordValida(): boolean {
    return !!(
      this.passwordActual &&
      this.nuevaPassword &&
      this.confirmarPassword &&
      this.nuevaPassword.length >= 6 &&
      this.nuevaPassword === this.confirmarPassword &&
      this.nuevaPassword !== this.passwordActual
    );
  }

  cambiarPassword(): void {
    if (!this.userId) return;

    if (!this.passwordActual) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campo requerido',
        detail: 'Debes ingresar tu contraseña actual.'
      });
      return;
    }

    if (!this.nuevaPassword || this.nuevaPassword.length < 6) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Contraseña muy corta',
        detail: 'La nueva contraseña debe tener al least 6 caracteres.'
      });
      return;
    }

    if (this.nuevaPassword === this.passwordActual) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Contraseña no permitida',
        detail: 'La nueva contraseña no puede ser igual a la anterior.'
      });
      return;
    }

    if (this.nuevaPassword !== this.confirmarPassword) {
      this.messageService.add({
        severity: 'error',
        summary: 'No coinciden',
        detail: 'Las contraseñas no coinciden.'
      });
      return;
    }

    this.guardando = true;
    this.authService.cambiarPassword(this.userId, { 
      password_actual: this.passwordActual,
      nueva_password: this.nuevaPassword,
      confirmar_password: this.confirmarPassword
    }).subscribe({
      next: (res) => {
        this.guardando = false;
        this.passwordActual = '';
        this.nuevaPassword = '';
        this.confirmarPassword = '';
        this.messageService.add({
          severity: 'success',
          summary: 'Contraseña actualizada',
          detail: res?.mensaje || 'Tu contraseña ha sido cambiada correctamente.'
        });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.guardando = false;
        const msg = err.error?.error || err.error?.detail || 'No se pudo cambiar la contraseña. Verifica que tu contraseña actual sea la correcta.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: msg
        });
        this.cdr.detectChanges();
      }
    });
  }

  displayDeleteStoryDialog = false;
  historiaAEliminar: any = null;
  eliminandoHistoria = false;

  abrirEliminarHistoria(story: any): void {
    this.historiaAEliminar = story;
    this.displayDeleteStoryDialog = true;
  }

  cancelarEliminarHistoria(): void {
    this.displayDeleteStoryDialog = false;
    this.historiaAEliminar = null;
    this.eliminandoHistoria = false;
  }

  confirmarEliminarHistoria(): void {
    if (!this.historiaAEliminar) return;
    this.eliminandoHistoria = true;
    const id = this.historiaAEliminar.id_publicacion;
    this.publicacionService.deletePublicacion(id).subscribe({
      next: () => {
        this.misHistorias = this.misHistorias.filter(h => h.id_publicacion !== id);
        this.messageService.add({
          severity: 'success',
          summary: 'Historia eliminada',
          detail: 'La historia fue eliminada correctamente.'
        });
        this.displayDeleteStoryDialog = false;
        this.historiaAEliminar = null;
        this.eliminandoHistoria = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo eliminar la historia.'
        });
        this.eliminandoHistoria = false;
        this.cdr.detectChanges();
      }
    });
  }

  eliminarHistoria(idOrStory: any): void {
    if (idOrStory && typeof idOrStory === 'object') {
      this.abrirEliminarHistoria(idOrStory);
    } else {
      const story = this.misHistorias.find(h => h.id_publicacion === idOrStory);
      this.abrirEliminarHistoria(story || { id_publicacion: idOrStory, titulo: 'Historia' });
    }
  }

  abrirDialogoEliminar(): void {
    this.confirmacionPassword = '';
    this.displayDeleteDialog = true;
  }

  confirmarEliminarCuenta(): void {
    if (!this.userId || !this.usuario) return;

    if (!this.confirmacionPassword) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Campo requerido',
        detail: 'Debes ingresar tu contraseña para confirmar la eliminación.'
      });
      return;
    }

    this.isDeleting = true;
    this.authService.eliminarCuenta(this.userId, this.confirmacionPassword).subscribe({
      next: () => {
        this.isDeleting = false;
        this.displayDeleteDialog = false;

        // Limpiar sesión local
        this.authService.logout();

        this.messageService.add({
          severity: 'info',
          summary: 'Cuenta eliminada',
          detail: 'Tu perfil y datos han sido eliminados de LastPage.'
        });

        setTimeout(() => {
          this.router.navigate(['/login']);
        }, 1500);
      },
      error: (err) => {
        this.isDeleting = false;
        const msg = err.error?.error || err.error?.detail || 'No se pudo eliminar la cuenta. Verifica que tu contraseña sea la correcta.';
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: msg
        });
        this.cdr.detectChanges();
      }
    });
  }

  volverAHome(): void {
    this.router.navigate(['/home']).catch(() => {
      if (typeof window !== 'undefined') {
        window.location.href = '/home';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  formatearFecha(fechaStr?: string): string {
    if (!fechaStr) return 'No disponible';
    const f = new Date(fechaStr);
    return f.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  formatearUltimoAcceso(fechaStr?: string): string {
    if (!fechaStr) return 'Reciente';
    const fecha = new Date(fechaStr);
    const ahora = new Date();
    const diffMin = Math.floor((ahora.getTime() - fecha.getTime()) / 60000);

    if (diffMin < 2) return 'En línea ahora';
    if (diffMin < 60) return `Hace ${diffMin} min`;
    const diffHoras = Math.floor(diffMin / 60);
    if (diffHoras < 24) return `Hace ${diffHoras} horas`;
    return this.formatearFecha(fechaStr);
  }
}
