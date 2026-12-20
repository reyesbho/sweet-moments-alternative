import { momentsApi } from "@/api/moments.api";
import type { Usuario, UsuarioCambios, UsuarioNuevo } from "@/interfaces/usuario";
import { isAxiosError } from "axios";

export const getUsuariosAction = async (): Promise<Usuario[]> => {
    const { data } = await momentsApi.get<Usuario[]>('/users');
    return data;
}

export const createUsuarioAction = async (usuario: UsuarioNuevo): Promise<Usuario> => {
    const { data } = await momentsApi.post<Usuario>('/users', usuario);
    return data;
}

export const updateUsuarioAction = async (uid: string, cambios: UsuarioCambios): Promise<Usuario> => {
    const { data } = await momentsApi.patch<Usuario>(`/users/${uid}`, cambios);
    return data;
}

// Mensaje para el admin según la respuesta de la API
export const mensajeDeError = (error: unknown, porDefecto: string): string => {
    if (!isAxiosError(error) || !error.response) return 'No se pudo conectar. Revisa la conexión e inténtalo de nuevo.';
    const { status, data } = error.response;
    // 400 (validación o "no puedes quitarte el acceso"), 404 y 409 traen mensajes en español
    if ([400, 404, 409].includes(status)) {
        if (typeof data?.message === 'string') return data.message;
        if (Array.isArray(data?.message) && typeof data.message[0]?.message === 'string') return data.message[0].message;
    }
    if (status === 403) return 'Solo un admin puede gestionar usuarios, y solo desde el portal.';
    return porDefecto;
}
