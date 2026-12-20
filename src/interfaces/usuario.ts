import type { Rol } from "@/auth/interface/user.interface";

export interface Usuario {
    uid: string,
    email: string,
    displayName: string,
    // null: cuenta sin rol (creada fuera del portal); no puede entrar
    role: Rol | null,
    disabled: boolean,
    createdAt: string,
    lastSignInAt: string | null,
}

export interface UsuarioNuevo {
    email: string,
    displayName: string,
    password: string,
    role: Rol,
}

export type UsuarioCambios = Partial<Pick<Usuario, 'displayName' | 'disabled'>> & {
    role?: Rol,
    password?: string,
};
