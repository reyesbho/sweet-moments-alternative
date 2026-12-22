import { useEffect } from "react";

// Título de la pestaña del navegador para la pantalla actual
export const useTitulo = (titulo: string) => {
    useEffect(() => {
        document.title = `${titulo} | Dulces Momentos`;
    }, [titulo]);
}
