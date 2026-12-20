import { useEffect, useRef, useState } from "react";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, Maximize, Minimize } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { TableroComandas } from "@/admin/components/comandas/TableroComandas";
import { useComandas } from "@/admin/hook/useComandas";
import { getHourFromDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";

// Reloj que avanza cada 30 s para recalcular "en X min" / "atrasado"
const useAhora = () => {
    const [ahora, setAhora] = useState(() => Date.now());
    useEffect(() => {
        const t = setInterval(() => setAhora(Date.now()), 30_000);
        return () => clearInterval(t);
    }, []);
    return ahora;
}

const ComandasPage = () => {
    const hoy = startOfDay(new Date());
    const [fecha, setFecha] = useState<Date>(hoy);
    const [calendarioAbierto, setCalendarioAbierto] = useState(false);
    const [pantallaCompleta, setPantallaCompleta] = useState(false);
    const contenedor = useRef<HTMLDivElement>(null);
    const ahora = useAhora();
    // iPhone no permite pantalla completa de un elemento: ahí no se muestra el botón
    const puedePantallaCompleta = typeof document !== 'undefined' && document.fullscreenEnabled;

    const { comandas, isLoading, isError, actualizado, cambiarEtapa } = useComandas(fecha);

    useEffect(() => {
        const onChange = () => setPantallaCompleta(document.fullscreenElement === contenedor.current);
        document.addEventListener('fullscreenchange', onChange);
        return () => document.removeEventListener('fullscreenchange', onChange);
    }, []);

    const alternarPantallaCompleta = () => {
        if (document.fullscreenElement) document.exitFullscreen();
        else contenedor.current?.requestFullscreen().catch(() => { /* el navegador no lo permite */ });
    }

    const esHoy = isSameDay(fecha, hoy);
    const esManana = isSameDay(fecha, addDays(hoy, 1));

    const diaBtn = (activo: boolean) => cn(
        'h-11 min-w-0 flex-1 whitespace-nowrap rounded-md px-2 text-sm font-medium transition-colors min-[400px]:px-3 sm:px-4 md:flex-none',
        activo ? 'bg-cacao text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
    );

    return (
        <div ref={contenedor} className={cn(pantallaCompleta && 'overflow-y-auto bg-background p-4 sm:p-6')}>
            <header className="mb-4 flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between">
                <div>
                    <h1 className="text-[1.75rem] leading-tight font-semibold">Comandas</h1>
                    <p className="mt-1 text-muted-foreground first-letter:uppercase">
                        {format(fecha, "EEEE d 'de' MMMM", { locale: es })}
                        {actualizado > 0 && <>, actualizado a las {getHourFromDate(new Date(actualizado))}</>}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <div role="group" aria-label="Día" className="flex min-w-0 flex-1 rounded-lg border border-border bg-card p-0.5 md:flex-none">
                        <button type="button" aria-pressed={esHoy} className={diaBtn(esHoy)} onClick={() => setFecha(hoy)}>Hoy</button>
                        <button type="button" aria-pressed={esManana} className={diaBtn(esManana)} onClick={() => setFecha(addDays(hoy, 1))}>Mañana</button>
                        <Popover open={calendarioAbierto} onOpenChange={setCalendarioAbierto}>
                            <PopoverTrigger asChild>
                                <button type="button" aria-pressed={!esHoy && !esManana} className={cn(diaBtn(!esHoy && !esManana), 'inline-flex items-center justify-center gap-1.5')}>
                                    <CalendarIcon className="hidden size-4 shrink-0 min-[400px]:block" />
                                    {!esHoy && !esManana ? format(fecha, 'd MMM', { locale: es }) : 'Otro día'}
                                </button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="end">
                                <Calendar
                                    mode="single"
                                    selected={fecha}
                                    defaultMonth={fecha}
                                    locale={es}
                                    required
                                    onSelect={(d: Date) => { setFecha(startOfDay(d)); setCalendarioAbierto(false); }}
                                />
                            </PopoverContent>
                        </Popover>
                    </div>
                    {puedePantallaCompleta && (
                        <Button
                            variant="outline"
                            size="lg"
                            className="h-11 shrink-0 bg-card px-3 sm:px-4"
                            onClick={alternarPantallaCompleta}
                            aria-label={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                            title={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                        >
                            {pantallaCompleta ? <Minimize /> : <Maximize />}
                            {/* En pantallas chicas solo el ícono */}
                            <span className="hidden sm:inline">{pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}</span>
                        </Button>
                    )}
                </div>
            </header>

            {isError ? (
                <div className="surface px-5 py-12 text-center">
                    <p className="font-medium">No se pudieron cargar las comandas</p>
                    <p className="mt-1 text-sm text-muted-foreground">Se vuelve a intentar cada minuto. Revisa la conexión.</p>
                </div>
            ) : isLoading ? (
                <div className="grid gap-3 md:grid-cols-4">
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className={cn('h-72 rounded-2xl', i > 0 && 'hidden md:block')} />)}
                </div>
            ) : comandas.length === 0 ? (
                <div className="surface px-5 py-12 text-center">
                    <p className="text-lg font-medium">No hay comandas para este día</p>
                    <p className="mt-1 text-muted-foreground">Cuando registren un pedido para este día aparecerá aquí.</p>
                </div>
            ) : (
                <TableroComandas comandas={comandas} ahora={ahora} onMover={cambiarEtapa} />
            )}
        </div>
    );
}

export default ComandasPage;
