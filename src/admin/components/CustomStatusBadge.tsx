import { cn } from '@/lib/utils';
import type { EstatusPedido, Pedido } from '@/interfaces/pedidos-response';
import { estatusPago, estatusPedido, etapaPedido, type Tono } from '@/lib/estatus';
import { formatCurrency } from '@/lib/format-currency';
import { porCobrar } from '@/lib/pedido';
import { etapaDe } from '../hook/useComandas';

const punto: Record<Tono, string> = {
    ok: 'bg-pistache',
    warn: 'bg-caramelo-claro',
    danger: 'bg-cereza',
    neutral: 'bg-input',
};

// Punto y texto, sin pastilla: en una lista larga el color solo debe llamar cuando hay algo que hacer
export const CustomStatusBadge = ({ status, className }: { status: EstatusPedido; className?: string }) => {
    // Estatus que el web no conoce (p. ej. uno retirado como BACKLOG): neutro en lugar de tronar
    const config = estatusPedido[status] ?? { label: String(status), tono: 'neutral' as Tono };
    return (
        <span className={cn('inline-flex items-center gap-2 text-sm whitespace-nowrap', className)}>
            <span aria-hidden className={cn('size-2 rounded-full', punto[config.tono])} />
            {config.label}
        </span>
    );
};

// Por hacer se detalla con la etapa de cocina cuando ya empezó
export const EstadoPedido = ({ pedido, className }: { pedido: Pedido; className?: string }) => {
    const etapa = etapaDe(pedido);
    if (pedido.estatus !== 'TODO' || etapa === 'SIN_EMPEZAR') return <CustomStatusBadge status={pedido.estatus} className={className} />;
    return (
        <span className={cn('inline-flex items-center gap-2 text-sm whitespace-nowrap', className)}>
            <span aria-hidden className={cn('size-2 rounded-full', etapa === 'LISTO' ? 'bg-pistache' : 'bg-caramelo-claro')} />
            {etapaPedido[etapa].corto}
        </span>
    );
}

// Situación del cobro con la cifra que importa: cuánto falta
export const Cobro = ({ pedido, className }: { pedido: Pedido; className?: string }) => {
    if (pedido.estatus === 'CANCELED') return <span className={cn('text-sm text-muted-foreground', className)}>Sin cobro</span>;
    const falta = porCobrar(pedido);
    if (falta > 0) return <span className={cn('figure text-sm font-medium whitespace-nowrap text-danger', className)}>Debe {formatCurrency(falta)}</span>;
    const config = estatusPago[pedido.estatusPago];
    return <span className={cn('text-sm whitespace-nowrap', pedido.estatusPago === 'PAGADO' ? 'text-ok' : 'text-warn', className)}>{config?.label ?? String(pedido.estatusPago)}</span>;
};
