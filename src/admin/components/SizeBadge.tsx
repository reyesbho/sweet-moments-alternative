import type { Size } from '@/interfaces/producto';
import { formatCurrency } from '@/lib/format-currency';
import { cn } from '@/lib/utils';

interface Props {
    size: Size,
    isSelected?: boolean,
    onSelected?: (size: Size) => void
}

// Opción de tamaño con su precio; sirve para elegir (pedido) o para editar (producto)
const SizeBadge = ({ size, isSelected = false, onSelected }: Props) => {
    return (
        <button
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelected?.(size)}
            className={cn(
                'flex min-w-24 flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors',
                isSelected
                    ? 'border-cacao bg-cacao text-white'
                    : 'border-border bg-card hover:border-caramelo'
            )}
        >
            <span className="text-sm font-medium">{size.size}</span>
            <span className={cn('figure text-sm', isSelected ? 'text-white/80' : 'text-muted-foreground')}>
                {formatCurrency(size.price || 0)}
            </span>
        </button>
    )
}

export default SizeBadge
