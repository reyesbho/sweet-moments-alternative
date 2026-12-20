// Rol de la cuenta (custom claim de Firebase, lo devuelve POST /user/auth)
export type Rol = 'admin' | 'usuario';

export interface User{
    email: string,
    displayName: string,
    role?: Rol,
}
