import { Link } from 'react-router';
import { FotoProducto } from '@/components/custom/FotoProducto';
import type { Producto } from '@/interfaces/producto';
import { formatCurrency } from '@/lib/format-currency';
import { categoriaLabel } from '@/lib/categoria';

interface productoCardProps {
    producto: Producto;
}

// Producto del catálogo: renglón en teléfono, tarjeta desde sm. Abre la edición
export const ProductoCard = ({ producto }: productoCardProps) => {
    return (
        <Link
            to={`/catalogos/productos/${producto.id}`}
            className="surface group flex h-full gap-4 overflow-hidden p-3 transition-colors hover:border-input sm:flex-col sm:gap-0 sm:p-0"
        >
            <FotoProducto src={producto.imagen} apagada={!producto.estatus} className="size-20 rounded-lg sm:aspect-4/3 sm:size-auto sm:w-full sm:rounded-none" />

            <div className="flex min-w-0 flex-1 flex-col sm:p-4">
                <h2 className="text-base leading-snug font-semibold group-hover:underline group-hover:underline-offset-4">{producto.name}</h2>
                <p className="text-sm text-muted-foreground">
                    {categoriaLabel(producto.category)}
                    {!producto.estatus && <span className="font-medium text-danger">{producto.category && ', '}no disponible</span>}
                </p>
                <dl className="figure mt-auto flex flex-wrap gap-x-4 gap-y-0.5 pt-2 text-sm sm:pt-4">
                    {producto.sizes.map(size => (
                        <div key={size.size} className="flex gap-1.5">
                            <dt className={size.size === 'Por defecto' ? 'sr-only' : 'text-muted-foreground'}>{size.size === 'Por defecto' ? 'Precio' : size.size}</dt>
                            <dd className="font-semibold">{formatCurrency(size.price ?? 0)}</dd>
                        </div>
                    ))}
                </dl>
            </div>
        </Link>
    );
}
