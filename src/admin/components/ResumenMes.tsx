import { format } from "date-fns";
import { es } from "date-fns/locale";
import { EstadoError } from "@/components/custom/Aviso";
import { Panel } from "@/components/custom/Panel";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { useResumePedidos } from "../hook/useResume";

const pedidosLabel = (n: number) => `${n} ${n === 1 ? 'pedido' : 'pedidos'}`;

const Renglon = ({ label, monto, pedidos, punto }: { label: string, monto: number, pedidos: number, punto: string }) => (
    <div className="flex items-baseline justify-between gap-3 py-2">
        <dt className="flex items-center gap-2">
            <span aria-hidden className={cn('size-2 rounded-full', punto)} />
            {label}
        </dt>
        <dd className="figure text-right">
            <span className="font-semibold">{formatCurrency(monto)}</span>
            <span className="block text-sm text-muted-foreground">{pedidosLabel(pedidos)}</span>
        </dd>
    </div>
);

// Dinero del mes en curso
export const ResumenMes = () => {
    const { data, isLoading, isError, isFetching, refetch } = useResumePedidos();
    const mes = format(new Date(), 'MMMM', { locale: es });

    if (isError) return <div className="surface"><EstadoError que="el resumen del mes" onReintentar={refetch} reintentando={isFetching} /></div>;

    // Vendido = por entregar + entregado, para que cuadre con los renglones de abajo
    const vendido = (data?.totalPorHacer ?? 0) + (data?.totalEcho ?? 0);
    const entregadoPct = vendido > 0 ? ((data?.totalEcho ?? 0) / vendido) * 100 : 0;

    return (
        <Panel titulo={`Vendido en ${mes}`}>
            {isLoading || !data ? (
                <div className="space-y-3"><Skeleton className="h-9 w-40" /><Skeleton className="h-28 w-full" /></div>
            ) : (
                <>
                    <p className="figure-lg text-[2rem] leading-none">{formatCurrency(vendido)}</p>
                    <div aria-hidden className="mt-4 mb-2 flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted">
                        {vendido > 0 && <>
                            <span className="bg-pistache" style={{ width: `${entregadoPct}%` }} />
                            <span className="flex-1 bg-caramelo-claro" />
                        </>}
                    </div>
                    <dl className="divide-y divide-border">
                        <Renglon label="Entregado" monto={data.totalEcho} pedidos={data.entregados} punto="bg-pistache" />
                        <Renglon label="Por entregar" monto={data.totalPorHacer} pedidos={data.porHacer} punto="bg-caramelo-claro" />
                        <Renglon label="Cancelado" monto={data.totalCancelado} pedidos={data.cancelados} punto="bg-input" />
                    </dl>
                </>
            )}
        </Panel>
    );
}
