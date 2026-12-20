import { signOut } from "firebase/auth";
import { authFirebase } from "@/firebase";
import { momentsApi } from "@/api/moments.api";

export const logoutAction = async (): Promise<void> => {
    // Primero Firebase: si no, una verificación de sesión en curso podría
    // crear otra cookie con el usuario que todavía sigue activo
    await signOut(authFirebase).catch(() => undefined);
    // La cookie es httpOnly: solo la API puede borrarla. Si falla (sin red),
    // vence sola en menos de una hora.
    await momentsApi.post('/user/logout').catch(() => undefined);
}
