// Para buscar sin importar mayúsculas ni acentos: "limon" encuentra "Limón"
export const normalizar = (texto: string): string =>
    texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
