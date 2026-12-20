import { signInWithEmailAndPassword, type UserCredential } from "firebase/auth";
import type { AuthResponse } from "../interface/AuhtResponse";
import { authFirebase } from "@/firebase";
import { momentsApi } from "@/api/moments.api";
import { isAxiosError } from "axios";
import { logoutAction } from "./logout.action";

export const loginAction = async (email: string, password: string): Promise<AuthResponse> => {
    const userCredentials: UserCredential = await signInWithEmailAndPassword(
        authFirebase,
        email,
        password
    );
    const authCredentials = {
        accessToken: await userCredentials.user.getIdToken(),
        displayName: userCredentials.user.displayName ?? '',
        email: userCredentials.user.email ?? '',
        emailVerified: userCredentials.user.emailVerified,
        uid: userCredentials.user.uid
    } as AuthResponse;
    // Sesión en la API; si la rechaza, también se cierra la de Firebase
    try {
        const { data } = await authMomentsAction(authCredentials);
        authCredentials.role = data?.role;
    } catch (error) {
        await logoutAction();
        throw error;
    }
    return authCredentials;
}

// La cuenta existe en Firebase pero no está autorizada en la API (403)
export class SinAccesoError extends Error {}

export const authMomentsAction = async (auth: AuthResponse) => {
    try {
        return await momentsApi.post('/user/auth', {
            idToken: auth.accessToken
        });
    } catch (error) {
        if (isAxiosError(error) && error.response?.status === 403) throw new SinAccesoError('Sin acceso');
        throw new Error('Error al authenticarse')
    }
}