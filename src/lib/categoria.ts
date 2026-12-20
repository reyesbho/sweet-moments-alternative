// Las categorías se guardan como "rosca_reyes"; en pantalla se muestran como "Rosca reyes"
export const categoriaLabel = (descripcion?: string): string => {
    if (!descripcion) return '';
    const texto = descripcion.replace(/_/g, ' ').trim();
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}
