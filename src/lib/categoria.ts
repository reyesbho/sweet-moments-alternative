import { normalizar } from "./texto";

// Las categorías se guardan como "rosca_reyes"; en pantalla se muestran como "Rosca reyes"
export const categoriaLabel = (descripcion?: string): string => {
    if (!descripcion) return '';
    const texto = descripcion.replace(/_/g, ' ').trim();
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Lo inverso: del nombre escrito a la clave que acepta la API (minúsculas y guion bajo)
export const aClaveCategoria = (nombre: string): string =>
    normalizar(nombre).replace(/[\s-]+/g, '_').replace(/[^a-z_]/g, '').replace(/^_+|_+$/g, '');
