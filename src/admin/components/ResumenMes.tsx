import { format } from "date-fns";
import { es } from "date-fns/locale";
import { formatCurrency } from "@/lib/format-currency";
import { cn } from "@/lib/utils";
import { useResumePedidos } from "../hook/useResume";

const pedidosLabel = (n: number) => `${n} ${n === 1 ? 'pedido' : 'pedidos'}`;

const Cifra = ({ label, monto, detalle, className }: { label: string, monto: number, detalle: string, className?: string }) => (
    <div className={cn('px-5 py-4', className)}>
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="figure mt-1 text-xl font-semibold">{formatCurrency(monto)}</dd>
        <dd className="text-sm text-muted-foreground">{detalle}</dd>
    </div>
);

// Resumen de dinero del mes en curso, en una sola superficie
export const ResumenMes = () => {
    const { data, isLoading } = useResumePedidos();
    const mes = format(new Date(), 'MMMM', { locale: es });

    // Vendido = por entregar + entregado; se calcula aquí porque el total de la API no suma bien los entregados
    const vendido = (data?.totalPorHacer ?? 0) + (data?.totalEcho ?? 0);
    const pedidosVendidos = (data?.porHacer ?? 0) + (data?.entregados ?? 0);

    return (
        <section aria-labelledby="mes-titulo" className="surface">
            <h2 id="mes-titulo" className="sr-only">Resumen de {mes}</h2>
            <dl className={cn('grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]', isLoading && 'opacity-50')}>
                <div className="col-span-2 border-b border-border px-5 py-4 lg:col-span-1 lg:border-r lg:border-b-0">
                    <dt className="text-sm text-muted-foreground first-letter:uppercase">Vendido en {mes}</dt>
                    <dd className="figure mt-1 text-[2rem] leading-tight font-semibold">{formatCurrency(vendido)}</dd>
                    <dd className="text-sm text-muted-foreground">{pedidosLabel(pedidosVendidos)}</dd>
                </div>
                <Cifra label="Por entregar" monto={data?.totalPorHacer ?? 0} detalle={pedidosLabel(data?.porHacer ?? 0)} className="border-r border-border" />
                <Cifra label="Entregado" monto={data?.totalEcho ?? 0} detalle={pedidosLabel(data?.entregados ?? 0)} className="lg:border-r lg:border-border" />
                <Cifra label="Cancelado" monto={data?.totalCancelado ?? 0} detalle={pedidosLabel(data?.cancelados ?? 0)} className="col-span-2 border-t border-border lg:col-span-1 lg:border-t-0" />
            </dl>
        </section>
    );
}
