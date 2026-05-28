import { Injectable, inject, EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { 
  Auth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile, 
  authState
} from '@angular/fire/auth';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private injector = inject(EnvironmentInjector); // Requerido para encapsular el contexto

  readonly usuario$: Observable<any> = authState(this.auth);

  async register(nombre: string, apellido: string, email: string, password: string): Promise<any> {
    // Forzamos el contexto de inyección para evitar el warning de angular-fire
    return runInInjectionContext(this.injector, async () => {
      try {
        const credencial = await createUserWithEmailAndPassword(this.auth, email, password);
        const nombreCompleto = `${nombre.trim()} ${apellido.trim()}`;
        
        if (credencial.user) {
          await updateProfile(credencial.user, { displayName: nombreCompleto });
        }
        return credencial.user;
      } catch (error: any) {
        throw new Error(this.manejarErroresFirebase(error.code));
      }
    });
  }

  async login(email: string, password: string): Promise<any> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const credencial = await signInWithEmailAndPassword(this.auth, email, password);
        return credencial.user;
      } catch (error: any) {
        throw new Error(this.manejarErroresFirebase(error.code));
      }
    });
  }

  async logout(): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      await signOut(this.auth);
    });
  }

  private manejarErroresFirebase(code: string): string {
    switch (code) {
      case 'auth/invalid-credential':
        return 'El correo o la contraseña son incorrectos.';
      case 'auth/email-already-in-use':
        return 'Este correo electrónico ya se encuentra registrado.';
      case 'auth/invalid-email':
        return 'El formato del correo electrónico no es válido.';
      case 'auth/weak-password':
        return 'La contraseña es demasiado débil (mínimo 6 caracteres).';
      default:
        return 'Ocurrió un error inesperado en la autenticación.';
    }
  }
}