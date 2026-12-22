import { useMemo } from 'react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import type { DayButton } from 'react-day-picker';
import { RenglonPedido } from '@/admin/components/RenglonPedido';
import { useCalendar } from '@/admin/hook/useCalendar';
import { EstadoError, EstadoVacio } from '@/components/custom/Aviso';
import { Encabezado } from '@/components/custom/Encabezado';
import { Panel } from '@/components/custom/Panel';
import { Calendar, CalendarDayButton } from '@/components/ui/calendar';
import { Skeleton } from '@/components/ui/skeleton';
import { formatCurrency } from '@/lib/format-currency';
import { contarEntregas } from '@/lib/pedido';

export default function OrderCalendar() {
  const { handleChangeMonth, selectedDate, setSelectedDate, pedidosPorFecha, ordersOnSelectedDate, isLoading, isError, isFetching, refetch } = useCalendar();
  const activos = ordersOnSelectedDate.filter(p => p.estatus !== 'CANCELED');
  const totalDia = activos.reduce((acc, p) => acc + p.total, 0);

  // Cada día muestra cuántas entregas tiene. Se memoiza para no recrear los botones y perder el foco del teclado
  const DiaConConteo = useMemo(() => function DiaConConteo({ children, ...props }: React.ComponentProps<typeof DayButton>) {
    const n = (pedidosPorFecha[props.day.date.toDateString()] ?? []).filter(p => p.estatus !== 'CANCELED').length;
    return (
      <CalendarDayButton {...props} aria-label={`${props['aria-label'] ?? ''}, ${n === 0 ? 'sin entregas' : contarEntregas(n)}`}>
        <b className="text-base font-medium">{children}</b>
        <b aria-hidden className="figure h-4 text-xs leading-4 font-semibold text-caramelo group-data-[selected=true]/day:text-white">{n > 0 ? n : ''}</b>
      </CalendarDayButton>
    );
  }, [pedidosPorFecha]);

  return (
    <>
      <Encabezado titulo="Calendario" detalle="El número bajo cada día son sus entregas." />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section aria-label="Mes" className="surface p-2 sm:p-4">
          <Calendar
            mode="single"
            onNextClick={handleChangeMonth}
            onPrevClick={handleChangeMonth}
            selected={selectedDate}
            onSelect={setSelectedDate}
            locale={es}
            className="w-full bg-transparent p-1 [--cell-size:--spacing(11)]"
            classNames={{ root: 'w-full', month_caption: 'flex h-(--cell-size) items-center justify-center font-display text-lg font-semibold first-letter:uppercase', caption_label: 'first-letter:uppercase', day: 'group/day relative flex-1 p-0.5 text-center select-none', today: 'rounded-md bg-accent' }}
            components={{ DayButton: DiaConConteo }}
          />
        </section>

        {isError ? (
          <div className="surface"><EstadoError que="el calendario" onReintentar={refetch} reintentando={isFetching} /></div>
        ) : (
          <Panel
            alRas
            titulo={selectedDate ? format(selectedDate, "EEEE d 'de' MMMM", { locale: es }) : 'Elige un día'}
            detalle={activos.length > 0 && <span className="figure">{contarEntregas(activos.length)}, {formatCurrency(totalDia)}</span>}
          >
            <div aria-live="polite">
              {isLoading ? (
                <div className="space-y-3 p-5"><Skeleton className="h-12 w-full" /><Skeleton className="h-12 w-full" /></div>
              ) : ordersOnSelectedDate.length > 0 ? (
                <ul className="divide-y divide-border">
                  {ordersOnSelectedDate.map((order) => <li key={order.id}><RenglonPedido pedido={order} /></li>)}
                </ul>
              ) : (
                <EstadoVacio icono={CalendarDays} titulo={selectedDate ? 'Sin entregas este día' : 'Ningún día elegido'}>
                  Toca un día con número para ver qué se entrega.
                </EstadoVacio>
              )}
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
