import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import CustomJumbotron from '@/admin/components/CustomJumbotron';
import { CustomPedidoCard } from '@/admin/components/CustomPedidoCard';
import { useCalendar } from '@/admin/hook/useCalendar';
import { formatCurrency } from '@/lib/format-currency';

export default function OrderCalendar() {
  const { handleChangeMonth, selectedDate, setSelectedDate, fechasPedidos, ordersOnSelectedDate } = useCalendar();
  const totalDia = ordersOnSelectedDate.reduce((acc, p) => acc + p.total, 0);

  return (
    <>
      <CustomJumbotron title="Calendario" subtitle="Elige un día para ver sus entregas." showButtonNew />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[auto_minmax(0,1fr)]">
        <section className="surface p-3">
          <Calendar
            mode="single"
            onNextClick={handleChangeMonth}
            onPrevClick={handleChangeMonth}
            selected={selectedDate}
            onSelect={setSelectedDate}
            locale={es}
            className="bg-transparent shadow-none [--cell-size:--spacing(10)]"
            modifiers={{ hasOrders: fechasPedidos ?? [] }}
            modifiersClassNames={{ hasOrders: 'dia-con-entregas' }}
          />
          <p className="flex items-center gap-2 border-t border-border px-2 pt-3 text-sm text-muted-foreground">
            <span aria-hidden className="size-1.5 rounded-full bg-caramelo" />
            Días con entregas
          </p>
        </section>

        <section className="surface" aria-live="polite">
          <div className="flex items-baseline justify-between gap-4 border-b border-border px-5 py-4">
            <h2 className="text-lg font-semibold first-letter:uppercase">
              {selectedDate ? format(selectedDate, "EEEE d 'de' MMMM", { locale: es }) : 'Elige un día'}
            </h2>
            {ordersOnSelectedDate.length > 0 && (
              <p className="text-sm text-muted-foreground">
                {ordersOnSelectedDate.length} {ordersOnSelectedDate.length === 1 ? 'entrega' : 'entregas'}, <span className="figure">{formatCurrency(totalDia)}</span>
              </p>
            )}
          </div>

          {ordersOnSelectedDate.length > 0 ? (
            <ul className="divide-y divide-border">
              {ordersOnSelectedDate.map((order) => (
                <li key={order.id}><CustomPedidoCard pedido={order} /></li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-12 text-center text-sm text-muted-foreground">
              No hay entregas este día.
            </p>
          )}
        </section>
      </div>
    </>
  );
}
