import { useAuthStore } from '@/auth/store/auth.store';
import { authFirebase } from '@/firebase';
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

const momentsApi = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true
})

// Rutas de sesión: no se renuevan ni se reintentan (evita ciclos)
const esRutaDeSesion = (url?: string) => !!url && /\/user\/(auth|logout)$/.test(url);

/* La cookie de la API dura 1 hora, pero la sesión de Firebase dura mucho más.
   Si la cookie venció, se pide un idToken nuevo a Firebase y se crea otra cookie
   sin molestar al usuario. Varias peticiones con 401 comparten la misma renovación. */
let renovando: Promise<boolean> | null = null;

export const renovarSesion = (): Promise<boolean> => {
    renovando ??= (async () => {
        const user = authFirebase.currentUser;
        if (!user) return false;
        try {
            const idToken = await user.getIdToken();
            await momentsApi.post('/user/auth', { idToken });
            return true;
        } catch {
            return false;
        }
    })().finally(() => { renovando = null; });
    return renovando;
}

// useAuthStore.getState() en lugar de useAuthStore() porque los interceptores
// de Axios no son componentes React y no pueden llamar hooks directamente
momentsApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as (InternalAxiosRequestConfig & { _reintento?: boolean }) | undefined;
    const status = error.response?.status;

    if (status === 401 && config && !config._reintento && !esRutaDeSesion(config.url)) {
      config._reintento = true;
      if (await renovarSesion()) return momentsApi(config);
    }

    // Sesión imposible de renovar (401) o usuario sin acceso (403): fuera
    if ((status === 401 || status === 403) && !esRutaDeSesion(config?.url)) {
      await useAuthStore.getState().logout();
    }

    return Promise.reject(error);
  }
);
export { momentsApi };
