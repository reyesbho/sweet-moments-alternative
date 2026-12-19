import { Button } from "@/components/ui/button"
import type { ProductoPedido } from "@/interfaces/pedidos-response"
import { formatCurrency } from "@/lib/format-currency"
import { Minus, Package, Plus, Trash2 } from "lucide-react"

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
        <div className="flex gap-3 px-5 py-3">
            <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
                {producto?.imagen
                    ? <img src={producto.imagen} alt="" className="size-full object-cover" />
                    : <Package className="size-5 text-muted-foreground/60" />}
            </div>

            <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{producto.name}</p>
                <p className="text-sm text-muted-foreground">
                    {nombreTamano && <>{nombreTamano}, </>}
                    <span className="figure">{formatCurrency(size.price || 0)}</span> c/u
                    {mode === 'view' && <> × <span className="figure">{cantidad}</span></>}
                </p>
                {caracteristicas && <p className="mt-0.5 text-sm text-muted-foreground italic">{caracteristicas}</p>}

                {mode === 'edit' &&
                    <div className="mt-2 inline-flex items-center rounded-md border border-border">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Quitar una pieza de ${producto.name}`}
                            disabled={cantidad <= 1}
                            onClick={() => onDecreaseQuantity(productoPedido.id)}
                        >
                            <Minus />
                        </Button>
                        <span className="figure w-8 text-center text-sm font-medium" aria-live="polite">{cantidad}</span>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Agregar una pieza de ${producto.name}`}
                            onClick={() => onIncreaseQuantity(productoPedido.id)}
                        >
                            <Plus />
                        </Button>
                    </div>}
            </div>

            <div className="flex flex-col items-end justify-between gap-2">
                <span className="figure font-semibold">{formatCurrency(subtotal)}</span>
                {mode === 'edit' &&
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-danger"
                        aria-label={`Quitar ${producto.name} del pedido`}
                        onClick={() => onRemove(productoPedido)}
                    >
                        <Trash2 />
                    </Button>}
            </div>
        </div>
    )
}
