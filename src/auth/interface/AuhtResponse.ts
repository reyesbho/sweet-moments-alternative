import type { Rol } from "./user.interface";

export interface AuthResponse {
    accessToken: string,
    displayName: string,
    email:string,
    emailVerified:boolean,
    uid: string,
    role?: Rol,
}
