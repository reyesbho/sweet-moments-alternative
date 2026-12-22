
import { FirebaseError } from 'firebase/app'
import { create } from 'zustand'
import { SinAccesoError, loginAction } from '../actions/login.action'
import { checkAuthAction } from '../actions/check-auth.action';
import type { User } from '../interface/user.interface';
import { logoutAction } from '../actions/logout.action';

type AuthStatus = 'Authenticated' | 'not-authenticated' | 'checking';
export type LoginResultado = 'ok' | 'credenciales' | 'sin-acceso' | 'intentos' | 'conexion';

type Auth = {
    //properties
    user: User | null,
    token: string | null,
    authStatus: AuthStatus,
    
    //getters
    isAdmin: () => boolean,

    //actions
    login: (email: string, password: string) => Promise<LoginResultado>,
    logout: () => void,
    checkAuthStatus: () => Promise<boolean>
}

export const useAuthStore = create<Auth>()((set, get) => ({
    user: null,
    token: null,
    authStatus: 'checking',
    // El rol viene de la API; solo afecta lo que se muestra. La API valida el rol en cada petición.
    isAdmin: () => get().user?.role === 'admin',
    login: async (email: string, password: string) => {
        try {
            const data = await loginAction(email, password);
            set({ user: {email, displayName: data.displayName, role: data.role}, token: data.accessToken, authStatus: 'Authenticated'});
            return 'ok';
        } catch (error) {
            set({ user: null, token: null, authStatus: 'not-authenticated'});
            if (error instanceof SinAccesoError) return 'sin-acceso';
            // Solo Firebase rechaza credenciales; lo demás (sin red, API caída) no es culpa de la contraseña
            if (!(error instanceof FirebaseError) || error.code === 'auth/network-request-failed') return 'conexion';
            return error.code === 'auth/too-many-requests' ? 'intentos' : 'credenciales';
        }
    },
    logout: async() => {
        await logoutAction();
        set({ user: null, token: null, authStatus:'not-authenticated'});
    },
    checkAuthStatus: async() => {
        const data = await checkAuthAction();
        if (!data) {
            set({ user: null, token: null, authStatus: 'not-authenticated'});
            return false;
        }
        set({ user: { email: data.email, displayName: data.displayName, role: data.role }, token: data.accessToken, authStatus: 'Authenticated'});
        return true;
    }
}))
