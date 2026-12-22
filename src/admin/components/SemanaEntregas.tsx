import { useState } from "react";
import { format, isToday } from "date-fns";
import { es } from "date-fns/locale";
import { CakeSlice } from "lucide-react";
import { Link } from "react-router";
import { EstadoError, EstadoVacio } from "@/components/custom/Aviso";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/format-currency";
import { contarEntregas, porCobrar } from "@/lib/pedido";
import { cn } from "@/lib/utils";
import { useSemanaEntregas, type DiaEntregas } from "../hook/useSemanaEntregas";
import { RenglonPedido } from "./RenglonPedido";

const MAX_PUNTOS = 9;

// La charola del día: un punto por entrega, verde cuando ya salió
const Charola = ({ pedidos }: { pedidos: DiaEntregas['pedidos'] }) => (
    <span aria-hidden className="flex h-6 max-w-7 flex-wrap content-start justify-center gap-1 sm:h-2 sm:max-w-none sm:justify-start">
        {pedidos.slice(0, MAX_PUNTOS).map(p => (
            <span key={p.id} className={cn('size-1.5 rounded-full sm:size-2', p.estatus === 'DONE' ? 'bg-pistache' : 'bg-caramelo-claro')} />
        ))}
    </span>
);

// Los próximos 7 días: arriba la carga de cada día, abajo las entregas del día elegido
export const SemanaEntregas = () => {
    const { dias, isLoading, isError, isFetching, refetch } = useSemanaEntregas();
    const [elegido, setElegido] = useState(0);
    const dia = dias[elegido];
    const falta = dia.pedidos.reduce((acc, p) => acc + porCobrar(p), 0);

    if (isError) return <div className="surface"><EstadoError que="la semana" onReintentar={refetch} reintentando={isFetching} /></div>;

    return (
        <section aria-label="Entregas de los próximos 7 días" className="surface overflow-clip">
            <div role="group" aria-label="Elegir día" className="grid grid-cols-7 border-b border-border">
                {dias.map(({ fecha, pedidos }, i) => {
                    const activo = i === elegido;
                    return (
                        <button
                            key={fecha.toISOString()}
                            type="button"
                            aria-pressed={activo}
                            aria-label={`${format(fecha, "EEEE d 'de' MMMM", { locale: es })}, ${contarEntregas(pedidos.length)}`}
                            onClick={() => setElegido(i)}
                            className={cn(
                                'relative flex cursor-pointer flex-col items-center gap-1 px-1 pt-3 pb-3 transition-colors -outline-offset-2 sm:items-start sm:px-4 sm:pb-4',
                                activo ? 'bg-card after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-cacao' : 'text-muted-foreground hover:bg-muted'
                            )}
                        >
                            <span className="text-xs first-letter:uppercase sm:text-sm">{isToday(fecha) ? 'Hoy' : format(fecha, 'EEE', { locale: es })}</span>
                            <span className="figure-lg text-xl leading-none sm:text-2xl">{format(fecha, 'd')}</span>
                            {isLoading ? <Skeleton className="h-2 w-8" /> : <Charola pedidos={pedidos} />}
                        </button>
                    );
                })}
            </div>

            <div aria-live="polite">
                <div className="flex items-baseline justify-between gap-4 px-4 pt-4 pb-2 sm:px-5">
                    <h2 className="text-base font-semibold first-letter:uppercase">{isToday(dia.fecha) ? 'Hoy' : format(dia.fecha, "EEEE d 'de' MMMM", { locale: es })}</h2>
                    {!isLoading && dia.pedidos.length > 0 && (
                        <p className="figure text-sm text-muted-foreground">
                            {contarEntregas(dia.pedidos.length)}{falta > 0 && <>, faltan <span className="font-medium text-danger">{formatCurrency(falta)}</span></>}
                        </p>
                    )}
                </div>
                {isLoading ? (
                    <div className="space-y-3 px-5 pt-2 pb-5">
                        {Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                    </div>
                ) : dia.pedidos.length === 0 ? (
                    <EstadoVacio
                        icono={CakeSlice}
                        titulo="Sin entregas este día"
                        accion={<Button asChild variant="outline"><Link to="/pedidos/new">Registrar un pedido</Link></Button>}
                    />
                ) : (
                    <ul className="divide-y divide-border">
                        {dia.pedidos.map(pedido => <li key={pedido.id}><RenglonPedido pedido={pedido} /></li>)}
                    </ul>
                )}
            </div>
        </section>
    );
}
