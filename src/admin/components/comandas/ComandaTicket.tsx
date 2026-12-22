import { differenceInCalendarDays } from "date-fns";
import { ChevronLeft, ChevronRight, MapPin, StickyNote } from "lucide-react";
import type { HTMLAttributes, Ref } from "react";
import { Link } from "react-router";
import type { EtapaPedido, Pedido } from "@/interfaces/pedidos-response";
import { formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { ETAPAS, etapaColor, etapaPedido } from "@/lib/estatus";
import { cn } from "@/lib/utils";
import { etapaDe } from "@/admin/hook/useComandas";

// Tiempo que falta para la entrega, en palabras cortas
const faltante = (entrega: Date, ahora: number) => {
    const min = Math.round((entrega.getTime() - ahora) / 60000);
    if (min < 0) {
        const atraso = -min;
        return { texto: atraso < 60 ? `Atrasado ${atraso} min` : `Atrasado ${Math.floor(atraso / 60)} h ${atraso % 60} min`, tono: 'atrasado' as const };
    }
    if (min === 0) return { texto: 'Ahora', tono: 'pronto' as const };
    if (min <= 60) return { texto: `En ${min} min`, tono: 'pronto' as const };
    // Otro día: se cuenta por fecha de calendario, no por horas
    const dias = differenceInCalendarDays(entrega, ahora);
    if (dias >= 1) return { texto: dias === 1 ? 'Mañana' : `En ${dias} días`, tono: 'normal' as const };
    const h = Math.floor(min / 60);
    return { texto: `En ${h} h${min % 60 ? ` ${min % 60} min` : ''}`, tono: 'normal' as const };
}

interface Props extends HTMLAttributes<HTMLElement> {
    pedido: Pedido,
    ahora: number,
    // Sin onMover no se muestran los botones (por ejemplo, en la copia que se arrastra)
    onMover?: (etapa: EtapaPedido) => void,
    // Copia que sigue al dedo o al cursor mientras se arrastra
    flotante?: boolean,
    // Original que queda en su columna mientras se arrastra la copia
    arrastrando?: boolean,
    ref?: Ref<HTMLElement>,
}

export const ComandaTicket = ({ pedido, ahora, onMover, flotante = false, arrastrando = false, className, ref, ...rest }: Props) => {
    const etapa = etapaDe(pedido);
    const i = ETAPAS.indexOf(etapa);
    const anterior = i > 0 ? ETAPAS[i - 1] : undefined;
    const siguiente = i < ETAPAS.length - 1 ? ETAPAS[i + 1] : undefined;
    const entrega = formatDateFromTimestamp(pedido.fechaEntrega);
    const tiempo = faltante(entrega, ahora);
    const listo = etapa === 'LISTO';
    // El atraso solo importa si todavía no está listo
    const atrasado = tiempo.tono === 'atrasado' && !listo;

    return (
        <article
            ref={ref}
            aria-label={`Comanda de ${pedido.cliente}, ${getHourFromDate(entrega)}`}
            className={cn(
                // w-full es obligatorio: un @container sin ancho propio se encoge a 0 dentro de la columna
                '@container flex w-full cursor-grab flex-col overflow-hidden rounded-xl border bg-card select-none',
                atrasado ? 'border-danger-border' : 'border-border',
                flotante && 'cursor-grabbing shadow-xl ring-2 ring-caramelo',
                arrastrando && 'opacity-40',
                className
            )}
            {...rest}
        >
            <div aria-hidden className={cn('h-1.5', etapaColor[etapa].franja)} />

            <header className="px-4 pt-3">
                <div className="flex items-baseline justify-between gap-3">
                    <p className="figure-lg text-[1.75rem] leading-none">{getHourFromDate(entrega)}</p>
                    {!listo && (
                        <p className={cn(
                            'text-right text-sm font-medium',
                            atrasado ? 'text-danger' : tiempo.tono === 'pronto' ? 'text-warn' : 'text-muted-foreground'
                        )}>
                            {tiempo.texto}
                        </p>
                    )}
                </div>
                <Link
                    to={`/pedidos/detail/${pedido.id}`}
                    draggable={false}
                    className="mt-2 line-clamp-2 block text-base leading-tight font-semibold break-words underline-offset-4 hover:underline"
                >
                    {pedido.cliente}
                </Link>
                {pedido.lugarEntrega && (
                    <p className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground">
                        <MapPin className="size-3.5 shrink-0" /><span className="truncate">{pedido.lugarEntrega}</span>
                    </p>
                )}
            </header>

            {/* Perforación del ticket */}
            <div aria-hidden className="mx-4 mt-3 border-t-2 border-dashed border-border" />

            <ul className="space-y-2 px-4 py-3">
                {pedido.productos.map(item => (
                    <li key={item.id} className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-1.5">
                        <span className="figure text-lg leading-tight font-semibold">{item.cantidad}×</span>
                        <div className="min-w-0">
                            <p className="leading-tight font-medium break-words">{item.producto.name}</p>
                            {item.size.size !== 'Por defecto' && <p className="text-sm text-muted-foreground">{item.size.size}</p>}
                            {item.caracteristicas && (
                                <p className="mt-1 w-fit rounded-md bg-warn-bg px-2 py-1 text-sm text-warn">{item.caracteristicas}</p>
                            )}
                        </div>
                    </li>
                ))}
            </ul>

            {pedido.detalles && (
                <div className="mx-4 mb-3 flex gap-2 rounded-md border border-warn-border bg-warn-bg px-3 py-2 text-sm text-warn">
                    <StickyNote className="mt-0.5 size-4 shrink-0" />
                    <p className="whitespace-pre-line">{pedido.detalles}</p>
                </div>
            )}

            {/* Alternativa al arrastre: un toque mueve la comanda a la columna vecina */}
            {onMover && (
                <footer className="flex gap-1.5 border-t border-border p-2">
                    {anterior && (
                        <button
                            type="button"
                            onClick={() => onMover(anterior)}
                            aria-label={`Regresar a ${etapaPedido[anterior].label}`}
                            title={`Regresar a ${etapaPedido[anterior].label}`}
                            className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground transition-colors hover:border-input hover:text-foreground cursor-pointer"
                        >
                            <ChevronLeft className="size-5" />
                        </button>
                    )}
                    {siguiente && (
                        <button
                            type="button"
                            onClick={() => onMover(siguiente)}
                            aria-label={`Mover a ${etapaPedido[siguiente].label}`}
                            className={cn(
                                'flex h-11 min-w-0 flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border px-1.5 text-sm font-semibold transition-opacity hover:opacity-90',
                                etapaColor[siguiente].activo
                            )}
                        >
                            <span className="truncate">{etapaPedido[siguiente].corto}</span>
                            {/* En tickets angostos se oculta la flecha para que quepa el nombre de la etapa */}
                            <ChevronRight className="hidden size-4 shrink-0 @[13rem]:block" />
                        </button>
                    )}
                </footer>
            )}
        </article>
    );
}
