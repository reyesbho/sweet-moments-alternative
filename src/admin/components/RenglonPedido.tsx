import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Link } from "react-router";
import type { Pedido } from "@/interfaces/pedidos-response";
import { getHourFromDate } from "@/lib/format-date";
import { entregaDe, resumenProductos } from "@/lib/pedido";
import { cn } from "@/lib/utils";
import { Cobro, EstadoPedido } from "./CustomStatusBadge";

interface Props {
    pedido: Pedido,
    // Agrega el día junto a la hora: para listas que mezclan fechas
    conFecha?: boolean,
}

// Renglón de entrega: hora, para quién, qué lleva y si falta cobrar.
// Es el mismo en Inicio, Calendario y la lista de pedidos en teléfono.
export const RenglonPedido = ({ pedido, conFecha = false }: Props) => {
    const entrega = entregaDe(pedido);
    const cerrado = pedido.estatus !== 'TODO';

    return (
        <Link
            to={`/pedidos/detail/${pedido.id}`}
            className="grid grid-cols-[3.75rem_minmax(0,1fr)] gap-x-3 px-4 py-3.5 transition-colors -outline-offset-2 hover:bg-muted sm:px-5"
        >
            <span className={cn('leading-tight', cerrado && 'text-muted-foreground')}>
                {conFecha && <span className="block text-sm font-semibold first-letter:uppercase">{format(entrega, 'd MMM', { locale: es })}</span>}
                <span className={cn('figure', conFecha ? 'text-sm text-muted-foreground' : 'figure-lg text-lg')}>{getHourFromDate(entrega)}</span>
            </span>
            <span className="min-w-0">
                <span className="flex items-baseline justify-between gap-3">
                    <span className={cn('truncate font-semibold', cerrado && 'text-muted-foreground')}>{pedido.cliente}</span>
                    <Cobro pedido={pedido} className="shrink-0" />
                </span>
                <span className="mt-0.5 line-clamp-2 text-sm">{resumenProductos(pedido)}</span>
                <span className="mt-1 flex items-center justify-between gap-3 text-muted-foreground">
                    <span className="truncate text-sm">{pedido.lugarEntrega || 'Sin lugar de entrega'}</span>
                    <EstadoPedido pedido={pedido} className="shrink-0" />
                </span>
            </span>
        </Link>
    )
}
