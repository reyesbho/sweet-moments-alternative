import type { Producto } from "@/interfaces/producto"
import { formatCurrency } from "@/lib/format-currency"
import { Package } from "lucide-react"

interface Props {
    producto: Producto
    onSelect: (product: Producto) => void
}

// Tarjeta del selector de productos: toda la tarjeta es el botón para agregarlo
export const CustomProductCard = ({ producto, onSelect }: Props) => {
    const precios = producto.sizes.map(s => s.price ?? 0);
    const desde = precios.length ? Math.min(...precios) : 0;

    return (
        <button
            type="button"
            onClick={() => onSelect(producto)}
            className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card text-left transition-colors hover:border-caramelo"
        >
            <div className="flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-muted">
                {producto.imagen
                    ? <img src={producto.imagen} alt="" className="size-full object-cover" />
                    : <Package className="size-8 text-muted-foreground/50" />}
            </div>
            <div className="flex flex-1 flex-col p-2.5">
                <span className="line-clamp-2 text-sm leading-snug font-medium">{producto.name}</span>
                <span className="mt-auto pt-1 text-sm text-muted-foreground">
                    {producto.sizes.length > 1 ? 'Desde ' : ''}<span className="figure text-foreground">{formatCurrency(desde)}</span>
                </span>
            </div>
        </button>
    )
}
