import { format, isToday } from "date-fns";
import { es } from "date-fns/locale";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { useSemanaEntregas } from "../hook/useSemanaEntregas";
import { Skeleton } from "@/components/ui/skeleton";

// Tira de 7 días con las entregas programadas: lo primero que se ve al entrar
export const SemanaEntregas = () => {
    const { dias, isLoading, isError } = useSemanaEntregas();
    const total = dias.reduce((acc, d) => acc + d.pedidos.length, 0);

    return (
        <section aria-labelledby="semana-titulo" className="surface overflow-hidden">
            <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
                <h2 id="semana-titulo" className="text-lg font-semibold">Entregas de la semana</h2>
                {!isLoading && !isError && (
                    <p className="text-sm text-muted-foreground">
                        {total === 0 ? 'Nada programado' : `${total} ${total === 1 ? 'entrega' : 'entregas'}`}
                    </p>
                )}
            </div>

            {isError ? (
                <p className="px-5 py-8 text-sm text-muted-foreground">
                    No se pudieron cargar las entregas. Recarga la página para intentarlo de nuevo.
                </p>
            ) : (
                <ol className="grid snap-x snap-mandatory auto-cols-[minmax(9.5rem,1fr)] grid-flow-col overflow-x-auto lg:auto-cols-auto lg:grid-flow-row lg:grid-cols-7 lg:overflow-visible">
                    {dias.map(({ fecha, pedidos }) => {
                        const hoy = isToday(fecha);
                        return (
                            <li
                                key={fecha.toISOString()}
                                className={cn('flex snap-start flex-col border-r border-border last:border-r-0', total > 0 || isLoading ? 'min-h-56' : 'min-h-32')}
                            >
                                <div className={cn('px-4 pt-3 pb-3', hoy ? 'bg-cacao text-white' : 'text-foreground')}>
                                    <p className={cn('text-sm first-letter:uppercase', hoy ? 'text-white/75' : 'text-muted-foreground')}>
                                        {hoy ? 'Hoy' : format(fecha, 'EEEE', { locale: es })}
                                    </p>
                                    <p className="figure text-[2rem] leading-none font-semibold">{format(fecha, 'd')}</p>
                                </div>

                                <div className="flex flex-1 flex-col gap-1.5 p-2">
                                    {isLoading ? (
                                        <>
                                            <Skeleton className="h-12 w-full" />
                                            <Skeleton className="h-12 w-3/4" />
                                        </>
                                    ) : pedidos.length === 0 ? (
                                        <p className="px-2 py-1 text-sm text-muted-foreground/70">Sin entregas</p>
                                    ) : (
                                        pedidos.map(pedido => (
                                            <Link
                                                key={pedido.id}
                                                to={`/pedidos/detail/${pedido.id}`}
                                                className={cn(
                                                    'block rounded-lg border px-2.5 py-2 transition-colors hover:border-caramelo/50 hover:bg-accent',
                                                    pedido.estatus === 'DONE' ? 'border-transparent bg-muted/60' : 'border-border bg-card'
                                                )}
                                            >
                                                <span className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                                    <span className="figure">{getHourFromDate(formatDateFromTimestamp(pedido.fechaEntrega))}</span>
                                                    {pedido.estatus === 'DONE'
                                                        ? <span className="text-ok">Entregado</span>
                                                        : pedido.estatusPago === 'PENDIENTE' && <span className="text-danger">Sin pagar</span>}
                                                </span>
                                                <span className={cn(
                                                    'mt-0.5 line-clamp-2 text-sm leading-snug font-medium break-words',
                                                    pedido.estatus === 'DONE' && 'text-muted-foreground'
                                                )}>
                                                    {pedido.cliente}
                                                </span>
                                            </Link>
                                        ))
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}
