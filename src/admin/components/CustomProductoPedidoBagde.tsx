import { Trash2 } from "lucide-react"
import { Cantidad } from "@/components/custom/Cantidad"
import { FotoProducto } from "@/components/custom/FotoProducto"
import { Button } from "@/components/ui/button"
import type { ProductoPedido } from "@/interfaces/pedidos-response"
import { formatCurrency } from "@/lib/format-currency"

interface Props {
    productoPedido: ProductoPedido,
    onRemove?: (producPedido: ProductoPedido) => void,
    onIncreaseQuantity?: (id: string) => void,
    onDecreaseQuantity?: (id: string) => void,
    mode?: 'view' | 'edit'
}

// Renglón de producto dentro de un pedido: miniatura, tamaño, cantidad y subtotal
export const CustomProductoPedidoBagde = ({ productoPedido, onRemove = () => { }, onIncreaseQuantity = () => { }, onDecreaseQuantity = () => { }, mode = 'view' }: Props) => {
    const { cantidad, caracteristicas, subtotal, size, producto } = productoPedido;
    const nombreTamano = size.size === 'Por defecto' ? null : size.size;

    return (
        <div className="flex gap-3 px-4 py-3.5 sm:px-5">
            <FotoProducto src={producto?.imagen} className="size-12 rounded-md" />

            <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-3">
                    <p className="leading-snug font-semibold break-words">
                        {mode === 'view' && <span className="figure">{cantidad} </span>}
                        {producto.name}
                    </p>
                    <span className="figure shrink-0 font-semibold">{formatCurrency(subtotal)}</span>
                </div>
                <p className="figure text-sm text-muted-foreground">
                    {nombreTamano && <>{nombreTamano}, </>}{formatCurrency(size.price || 0)} c/u
                </p>
                {caracteristicas && <p className="mt-1.5 w-fit rounded-md bg-warn-bg px-2 py-1 text-sm text-warn">{caracteristicas}</p>}

                {mode === 'edit' &&
                    <div className="mt-2 flex items-center justify-between">
                        <Cantidad
                            de={producto.name}
                            value={cantidad}
                            onMenos={() => onDecreaseQuantity(productoPedido.id)}
                            onMas={() => onIncreaseQuantity(productoPedido.id)}
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="text-muted-foreground hover:text-danger"
                            aria-label={`Quitar ${producto.name} del pedido`}
                            onClick={() => onRemove(productoPedido)}
                        >
                            <Trash2 />
                        </Button>
                    </div>}
            </div>
        </div>
    )
}
