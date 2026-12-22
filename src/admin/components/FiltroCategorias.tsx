import { Opciones } from "@/components/custom/Opciones";
import { categoriaLabel } from "@/lib/categoria";
import { useCategories } from "../hook/useCategories";

const TODAS = '*';

// Chips de categoría; en teléfono se deslizan en un renglón en vez de ocupar varios
export const FiltroCategorias = ({ name, value, onChange }: { name: string, value?: string, onChange: (categoria?: string) => void }) => {
    const { data: categorias = [] } = useCategories();
    return (
        <Opciones
            etiqueta="Filtrar por categoría"
            name={name}
            value={value ?? TODAS}
            onChange={(v) => onChange(v === TODAS ? undefined : v)}
            opciones={[{ value: TODAS, label: 'Todas' }, ...categorias.map(c => ({ value: c.descripcion, label: categoriaLabel(c.descripcion) }))]}
            className="max-sm:-mx-4 max-sm:flex-nowrap max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 max-sm:[scrollbar-width:none] max-sm:*:shrink-0"
        />
    );
}
