import { cn } from '@/lib/utils';
import type { EstatusPago, EstatusPedido } from '@/interfaces/pedidos-response';
import { estatusPago, estatusPedido, tonoClases, type Tono } from '@/lib/estatus';

const Pill = ({ label, tono, className }: { label: string; tono: Tono; className?: string }) => (
    <span
        className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap',
            tonoClases[tono],
            className
        )}
    >
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        {label}
    </span>
);

export const CustomStatusBadge = ({ status, className }: { status: EstatusPedido; className?: string }) => {
    // Estatus que el web no conoce (p. ej. uno retirado como BACKLOG): badge neutro en lugar de tronar
    const config = estatusPedido[status] ?? { label: String(status), tono: 'neutral' as Tono };
    return <Pill label={config.label} tono={config.tono} className={className} />;
};

export const PagoBadge = ({ status, className }: { status: EstatusPago; className?: string }) => {
    const config = estatusPago[status] ?? { label: String(status), tono: 'neutral' as Tono };
    return <Pill label={config.label} tono={config.tono} className={className} />;
};
