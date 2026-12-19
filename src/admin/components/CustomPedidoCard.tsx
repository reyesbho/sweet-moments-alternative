import type { Pedido } from "@/interfaces/pedidos-response"
import { Link } from "react-router";
import { CustomStatusBadge, PagoBadge } from "./CustomStatusBadge";
import { formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { formatCurrency } from "@/lib/format-currency";

export interface Props {
    pedido: Pedido
}

// Renglón de pedido para listas por día (calendario)
export const CustomPedidoCard = ({ pedido }: Props) => {
    const piezas = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);

    return (
        <Link
            to={`/pedidos/detail/${pedido.id}`}
            className="grid grid-cols-[3.5rem_minmax(0,1fr)_auto] items-start gap-3 px-5 py-3 hover:bg-accent/60"
        >
            <span className="figure pt-0.5 text-sm font-medium">{getHourFromDate(formatDateFromTimestamp(pedido.fechaEntrega))}</span>
            <span className="min-w-0">
                <span className="block truncate font-medium">{pedido.cliente}</span>
                <span className="block truncate text-sm text-muted-foreground">
                    {piezas} {piezas === 1 ? 'pieza' : 'piezas'}{pedido.lugarEntrega ? `, ${pedido.lugarEntrega}` : ''}
                </span>
                <span className="mt-2 flex flex-wrap gap-1.5">
                    <CustomStatusBadge status={pedido.estatus} />
                    <PagoBadge status={pedido.estatusPago} />
                </span>
            </span>
            <span className="figure font-semibold">{formatCurrency(pedido.total)}</span>
        </Link>
    )
}
