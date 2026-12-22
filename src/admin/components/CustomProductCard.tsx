import { Plus } from "lucide-react"
import { FotoProducto } from "@/components/custom/FotoProducto"
import type { Producto } from "@/interfaces/producto"
import { formatCurrency } from "@/lib/format-currency"

interface Props {
    producto: Producto
    onSelect: (product: Producto) => void
}

// Opción del selector de productos: renglón en teléfono, tarjeta con foto desde sm
export const CustomProductCard = ({ producto, onSelect }: Props) => {
    const precios = producto.sizes.map(s => s.price ?? 0);
    const desde = precios.length ? Math.min(...precios) : 0;

    return (
        <button
            type="button"
            onClick={() => onSelect(producto)}
            className="group flex w-full cursor-pointer items-center gap-3 overflow-hidden rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-input hover:bg-muted sm:h-full sm:flex-col sm:items-stretch sm:gap-0 sm:p-0"
        >
            <FotoProducto src={producto.imagen} className="size-14 rounded-md sm:aspect-4/3 sm:size-auto sm:w-full sm:rounded-none" />
            <span className="flex min-w-0 flex-1 items-center gap-2 sm:items-start sm:p-3">
                <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 leading-snug font-semibold sm:text-sm">{producto.name}</span>
                    <span className="figure mt-0.5 block text-sm text-muted-foreground">
                        {producto.sizes.length > 1 ? 'Desde ' : ''}{formatCurrency(desde)}
                    </span>
                </span>
                <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-cacao group-hover:bg-cacao group-hover:text-white sm:size-7">
                    <Plus className="size-4" />
                </span>
            </span>
        </button>
    )
}
