import { useEffect, useState } from "react";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, ChefHat, Maximize, Minimize } from "lucide-react";
import { EstadoError, EstadoVacio } from "@/components/custom/Aviso";
import { Encabezado } from "@/components/custom/Encabezado";
import { Segmento, Segmentos } from "@/components/custom/Segmentos";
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
    const ahora = useAhora();
    // iPhone no permite pantalla completa de un elemento: ahí no se muestra el botón
    const puedePantallaCompleta = typeof document !== 'undefined' && document.fullscreenEnabled;

    const { comandas, isLoading, isError, isFetching, refetch, actualizado, cambiarEtapa } = useComandas(fecha);

    useEffect(() => {
        const onChange = () => setPantallaCompleta(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', onChange);
        return () => {
            document.removeEventListener('fullscreenchange', onChange);
            // Al salir de comandas se recupera el menú
            if (document.fullscreenElement) document.exitFullscreen();
        };
    }, []);

    const alternarPantallaCompleta = () => {
        if (document.fullscreenElement) document.exitFullscreen();
        // Se agranda la página entera (index.css oculta el menú): así el calendario y los avisos también se ven
        else document.documentElement.requestFullscreen().catch(() => { /* el navegador no lo permite */ });
    }

    const esHoy = isSameDay(fecha, hoy);
    const esManana = isSameDay(fecha, addDays(hoy, 1));

    return (
        <div>
            <Encabezado
                titulo="Comandas"
                detalle={
                    <p className="first-letter:uppercase">
                        {format(fecha, "EEEE d 'de' MMMM", { locale: es })}
                        {actualizado > 0 && <span className="figure">, actualizado a las {getHourFromDate(new Date(actualizado))}</span>}
                    </p>
                }
                acciones={
                    <>
                        <Segmentos etiqueta="Día" className="max-sm:flex-1">
                            <Segmento activo={esHoy} onClick={() => setFecha(hoy)}>Hoy</Segmento>
                            <Segmento activo={esManana} onClick={() => setFecha(addDays(hoy, 1))}>Mañana</Segmento>
                            <Popover open={calendarioAbierto} onOpenChange={setCalendarioAbierto}>
                                <PopoverTrigger asChild>
                                    <Segmento activo={!esHoy && !esManana}>
                                        <CalendarIcon className="size-4 shrink-0" />
                                        {!esHoy && !esManana ? format(fecha, 'd MMM', { locale: es }) : 'Otro día'}
                                    </Segmento>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="end">
                                    <Calendar
                                        mode="single"
                                        selected={fecha}
                                        defaultMonth={fecha}
                                        locale={es}
                                        required
                                        className="[--cell-size:--spacing(10)]"
                                        onSelect={(d: Date) => { setFecha(startOfDay(d)); setCalendarioAbierto(false); }}
                                    />
                                </PopoverContent>
                            </Popover>
                        </Segmentos>
                        {puedePantallaCompleta && (
                            <Button
                                variant="outline"
                                size="lg"
                                className="max-lg:w-10 max-lg:px-0! pointer-coarse:max-lg:w-12"
                                onClick={alternarPantallaCompleta}
                                aria-label={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                                title={pantallaCompleta ? 'Salir de pantalla completa' : 'Pantalla completa'}
                            >
                                {pantallaCompleta ? <Minimize /> : <Maximize />}
                                <span className="hidden lg:inline">{pantallaCompleta ? 'Salir' : 'Pantalla completa'}</span>
                            </Button>
                        )}
                    </>
                }
            />

            {isError ? (
                <div className="surface"><EstadoError que="las comandas" onReintentar={refetch} reintentando={isFetching} /></div>
            ) : isLoading ? (
                <div className="grid gap-3 md:grid-cols-4">
                    {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className={cn('h-72 rounded-xl', i > 0 && 'hidden md:block')} />)}
                </div>
            ) : comandas.length === 0 ? (
                <div className="surface">
                    <EstadoVacio icono={ChefHat} titulo="No hay comandas para este día">
                        Cuando registren un pedido para este día aparecerá aquí solo.
                    </EstadoVacio>
                </div>
            ) : (
                <TableroComandas comandas={comandas} ahora={ahora} onMover={cambiarEtapa} />
            )}
        </div>
    );
}

export default ComandasPage;
