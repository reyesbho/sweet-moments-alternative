
import { create } from 'zustand'
import { SinAccesoError, loginAction } from '../actions/login.action'
import { checkAuthAction } from '../actions/check-auth.action';
import type { User } from '../interface/user.interface';
import { logoutAction } from '../actions/logout.action';

type AuthStatus = 'Authenticated' | 'not-authenticated' | 'checking';
export type LoginResultado = 'ok' | 'credenciales' | 'sin-acceso';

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
            return error instanceof SinAccesoError ? 'sin-acceso' : 'credenciales';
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
