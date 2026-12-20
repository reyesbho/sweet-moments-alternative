import { Package } from 'lucide-react';
import { Link } from 'react-router';
import type { Producto } from '@/interfaces/producto';
import { formatCurrency } from '@/lib/format-currency';
import { categoriaLabel } from '@/lib/categoria';
import { cn } from '@/lib/utils';

interface productoCardProps {
    producto: Producto;
}

// Tarjeta del catálogo: abre la edición del producto
export const ProductoCard = ({ producto }: productoCardProps) => {
    return (
        <Link
            to={`/catalogos/productos/${producto.id}`}
            className="surface group flex flex-col overflow-hidden transition-colors hover:border-caramelo"
        >
            <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden bg-muted">
                {producto.imagen
                    ? <img src={producto.imagen} alt="" className={cn('size-full object-cover', !producto.estatus && 'opacity-50 grayscale')} />
                    : <Package className="size-10 text-muted-foreground/40" />}
                {!producto.estatus && (
                    <span className="absolute top-3 left-3 rounded-full border border-neutral-border bg-neutral-bg px-2.5 py-0.5 text-xs font-medium text-neutral">
                        No disponible
                    </span>
                )}
            </div>

            <div className="flex flex-1 flex-col p-4">
                <p className="text-sm text-muted-foreground">{categoriaLabel(producto.category)}</p>
                <h3 className="mt-0.5 text-base leading-snug font-semibold">{producto.name}</h3>
                {producto.descripcion && (
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{producto.descripcion}</p>
                )}

                <div className="mt-auto pt-3">
                    <dl className="flex flex-wrap gap-x-4 gap-y-1 border-t border-border pt-3 text-sm">
                        {producto.sizes.map(size => (
                            <div key={size.size} className="flex gap-1.5">
                                <dt className="text-muted-foreground">{size.size === 'Por defecto' ? 'Precio' : size.size}</dt>
                                <dd className="figure font-medium">{formatCurrency(size.price ?? 0)}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </div>
        </Link>
    );
}
