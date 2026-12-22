import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Check } from "lucide-react";
import { Link } from "react-router";
import { Panel } from "@/components/custom/Panel";
import { Button } from "@/components/ui/button";
import type { Pedido } from "@/interfaces/pedidos-response";
import { entregaDe } from "@/lib/pedido";
import { Cobro } from "./CustomStatusBadge";

const VISIBLES = 5;

interface Props {
    pedidos: Pedido[],
    onEntregar: (pedido: Pedido) => void,
    ocupado: boolean,
}

// Entregas de días pasados que siguen abiertas: se cierran desde aquí con un toque
export const PedidosSinCerrar = ({ pedidos, onEntregar, ocupado }: Props) => {
    if (pedidos.length === 0) return null;

    return (
        <Panel
            alRas
            titulo={pedidos.length === 1 ? '1 pedido sin cerrar' : `${pedidos.length} pedidos sin cerrar`}
            detalle={pedidos.length === 1 ? 'Su entrega ya pasó y sigue por hacer.' : 'Su entrega ya pasó y siguen por hacer.'}
        >
            <ul className="divide-y divide-border">
                {pedidos.slice(0, VISIBLES).map(pedido => (
                    <li key={pedido.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                        <div className="min-w-0 flex-1">
                            <Link to={`/pedidos/detail/${pedido.id}`} className="block truncate font-semibold underline-offset-4 hover:underline">{pedido.cliente}</Link>
                            <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
                                <span className="first-letter:uppercase">{format(entregaDe(pedido), 'EEE d MMM', { locale: es })}</span>
                                <Cobro pedido={pedido} />
                            </p>
                        </div>
                        <Button variant="outline" size="sm" disabled={ocupado} onClick={() => onEntregar(pedido)} aria-label={`Marcar entregado el pedido de ${pedido.cliente}`}>
                            <Check />
                            Entregado
                        </Button>
                    </li>
                ))}
            </ul>
            {pedidos.length > VISIBLES && (
                <Link to="/pedidos" className="block border-t border-border px-5 py-3 text-sm font-medium text-caramelo hover:bg-muted">
                    Ver los {pedidos.length} en Pedidos
                </Link>
            )}
        </Panel>
    );
}
