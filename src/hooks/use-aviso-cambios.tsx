import { useEffect, useRef } from "react";
import { useBlocker } from "react-router";
import { ConfirmarDialogo } from "@/components/custom/ConfirmarDialogo";

// Evita perder un formulario a medias: pregunta antes de cambiar de pantalla o cerrar la pestaña.
// permitirSalida(true) se llama justo antes de guardar, para que la navegación posterior no pregunte.
export const useAvisoCambios = (hayCambios: boolean) => {
    const salidaPermitida = useRef(false);
    const bloqueo = useBlocker(({ currentLocation, nextLocation }) =>
        hayCambios && !salidaPermitida.current && currentLocation.pathname !== nextLocation.pathname);

    useEffect(() => {
        if (!hayCambios) return;
        const avisar = (e: BeforeUnloadEvent) => e.preventDefault();
        window.addEventListener('beforeunload', avisar);
        return () => window.removeEventListener('beforeunload', avisar);
    }, [hayCambios]);

    const aviso = (
        <ConfirmarDialogo
            abierto={bloqueo.state === 'blocked'}
            titulo="¿Salir sin guardar?"
            descripcion="Los cambios de esta pantalla se van a perder."
            confirmar="Salir sin guardar"
            cancelar="Seguir editando"
            destructivo
            onConfirmar={() => bloqueo.proceed?.()}
            onCancelar={() => bloqueo.reset?.()}
        />
    );

    return { aviso, permitirSalida: (permitir: boolean) => { salidaPermitida.current = permitir; } };
}
