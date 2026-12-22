import { useState } from 'react';
import { isAxiosError } from 'axios';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Check, ClipboardX, MapPin, MoreHorizontal, Pencil, Plus, RotateCcw, X } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { AbonosModal } from '@/admin/components/AbonosModal';
import { CustomProductoPedidoBagde } from '@/admin/components/CustomProductoPedidoBagde';
import { CustomStatusBadge } from '@/admin/components/CustomStatusBadge';
import { useAccionesPedido } from '@/admin/hook/useAccionesPedido';
import { etapaDe } from '@/admin/hook/useComandas';
import { usePedido } from '@/admin/hook/usePedido';
import { EstadoError, EstadoVacio } from '@/components/custom/Aviso';
import { ConfirmarDialogo } from '@/components/custom/ConfirmarDialogo';
import { Encabezado } from '@/components/custom/Encabezado';
import { Panel } from '@/components/custom/Panel';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import type { Pedido } from '@/interfaces/pedidos-response';
import { ETAPAS, estatusPago, etapaPedido, tipoPagoLabel } from '@/lib/estatus';
import { formatCurrency } from '@/lib/format-currency';
import { formatDateFromTimestamp, getHourFromDate } from '@/lib/format-date';
import { entregaDe, porCobrar, sumaAbonos } from '@/lib/pedido';
import { cn } from '@/lib/utils';

// Avance en cocina: las cuatro etapas son una secuencia real
const Cocina = ({ pedido }: { pedido: Pedido }) => {
    const actual = ETAPAS.indexOf(etapaDe(pedido));
    return (
        <Panel titulo="Cocina" detalle={etapaPedido[ETAPAS[actual]].label} accion={<Button asChild variant="ghost" size="sm"><Link to="/comandas">Ver comandas</Link></Button>}>
            <ol className="flex gap-1.5" aria-label="Etapas">
                {ETAPAS.map((etapa, i) => (
                    <li key={etapa} aria-current={i === actual ? 'step' : undefined} className={cn('h-2 flex-1 rounded-full', i > actual ? 'bg-muted shadow-[inset_0_0_0_1px_var(--border)]' : actual === ETAPAS.length - 1 ? 'bg-pistache' : 'bg-caramelo-claro')}>
                        <span className="sr-only">{etapaPedido[etapa].label}{i < actual && ', terminada'}</span>
                    </li>
                ))}
            </ol>
        </Panel>
    );
}

const Pago = ({ pedido, onAbonar, onPagado, ocupado }: { pedido: Pedido, onAbonar: () => void, onPagado: () => void, ocupado: boolean }) => {
    const abonos = pedido.abonos ?? [];
    const falta = porCobrar(pedido);
    const cancelado = pedido.estatus === 'CANCELED';
    const pagado = pedido.estatusPago === 'PAGADO';
    const recibido = pagado ? pedido.total : sumaAbonos(abonos);
    const avance = pedido.total > 0 ? Math.min((recibido / pedido.total) * 100, 100) : 0;

    return (
        <Panel titulo="Pago" detalle={cancelado ? undefined : [estatusPago[pedido.estatusPago]?.label, pedido.tipoPago && tipoPagoLabel[pedido.tipoPago]].filter(Boolean).join(', ')}>
            <p className="text-sm text-muted-foreground">{cancelado ? 'Pedido cancelado, sin cobro' : pagado ? 'Cobrado' : 'Falta por cobrar'}</p>
            <p className={cn('figure-lg text-[2rem] leading-tight', falta > 0 && 'text-danger', cancelado && 'text-muted-foreground')}>
                {formatCurrency(cancelado ? 0 : pagado ? pedido.total : falta)}
            </p>
            {!cancelado && (
                <>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(avance)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del pago">
                        <div className="h-full rounded-full bg-pistache" style={{ width: `${avance}%` }} />
                    </div>
                    <p className="figure mt-1.5 text-sm text-muted-foreground">{formatCurrency(recibido)} de {formatCurrency(pedido.total)}</p>
                </>
            )}
            {abonos.length > 0 && (
                <div className="mt-4 border-t border-border pt-3">
                    <h3 className="mb-1 font-sans text-sm font-semibold tracking-normal">Abonos</h3>
                    <ul className="text-sm">
                        {abonos.map((abono, index) => (
                            <li key={index} className="flex justify-between py-1">
                                <span className="text-muted-foreground">{format(formatDateFromTimestamp(abono.fecha), "d 'de' MMMM", { locale: es })}</span>
                                <span className="figure">{formatCurrency(abono.monto)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            {!cancelado && !pagado && (
                <div className="mt-4 flex gap-2">
                    <Button variant="outline" className="flex-1" disabled={ocupado} onClick={onAbonar}><Plus />Registrar abono</Button>
                    <Button variant="outline" className="flex-1" disabled={ocupado} onClick={onPagado}><Check />Ya pagó todo</Button>
                </div>
            )}
        </Panel>
    );
}

export const PedidoDetail = () => {
    const { id } = useParams();
    const { data: pedido, isLoading, isFetching, error, refetch } = usePedido(id || '');
    const { entregar, reabrir, cancelar, marcarPagado, abonar, isPending } = useAccionesPedido();
    const [abonando, setAbonando] = useState(false);
    const [cancelando, setCancelando] = useState(false);

    if (isLoading) {
        return (
            <div className="space-y-5" role="status" aria-label="Cargando pedido">
                <Skeleton className="h-16 w-72 max-w-full" />
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]"><Skeleton className="h-64" /><Skeleton className="h-64" /></div>
            </div>
        );
    }

    if (!pedido) {
        const noExiste = isAxiosError(error) && error.response?.status === 404;
        return (
            <>
                <Encabezado titulo="Pedido" volver={{ to: '/pedidos', label: 'Pedidos' }} />
                <div className="surface">
                    {noExiste
                        ? <EstadoVacio icono={ClipboardX} titulo="Este pedido ya no existe" accion={<Button asChild variant="outline"><Link to="/pedidos">Ver pedidos</Link></Button>}>Puede que se haya eliminado.</EstadoVacio>
                        : <EstadoError que="el pedido" onReintentar={refetch} reintentando={isFetching} />}
                </div>
            </>
        );
    }

    const entrega = entregaDe(pedido);

    return (
        <>
            <Encabezado
                titulo={pedido.cliente}
                volver={{ to: '/pedidos', label: 'Pedidos' }}
                detalle={
                    <>
                        <p className="figure first-letter:uppercase">{format(entrega, "EEEE d 'de' MMMM", { locale: es })}, {getHourFromDate(entrega)}</p>
                        <p className="flex items-start gap-1.5"><MapPin aria-hidden className="mt-1 size-4 shrink-0" />{pedido.lugarEntrega || 'Sin lugar de entrega'}</p>
                        <CustomStatusBadge status={pedido.estatus} className="mt-2 font-medium text-foreground" />
                    </>
                }
                acciones={
                    <>
                        {pedido.estatus === 'TODO' && <Button size="lg" className="max-sm:flex-1" disabled={isPending} onClick={() => entregar(pedido)}><Check />Marcar entregado</Button>}
                        <Button asChild size="lg" variant="outline" className="max-sm:flex-1"><Link to={`/pedidos/${pedido.id}`}><Pencil />Editar</Link></Button>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon-lg" aria-label="Más acciones"><MoreHorizontal /></Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                {pedido.estatus !== 'TODO' && <DropdownMenuItem onSelect={() => reabrir(pedido)}><RotateCcw />Volver a «Por hacer»</DropdownMenuItem>}
                                {pedido.estatus !== 'CANCELED' && <DropdownMenuItem variant="destructive" onSelect={() => setCancelando(true)}><X />Cancelar pedido</DropdownMenuItem>}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </>
                }
            />

            <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <div className="space-y-5">
                    {pedido.detalles && (
                        <section aria-label="Notas del pedido" className="rounded-xl border border-warn-border bg-warn-bg px-4 py-3 text-warn sm:px-5">
                            <h2 className="text-sm font-semibold text-warn">Notas</h2>
                            <p className="whitespace-pre-line">{pedido.detalles}</p>
                        </section>
                    )}
                    <Panel titulo="Productos" alRas>
                        <ul className="divide-y divide-border">
                            {pedido.productos.map((productoPedido) => (
                                <li key={productoPedido.id}><CustomProductoPedidoBagde productoPedido={productoPedido} /></li>
                            ))}
                        </ul>
                        <div className="flex items-baseline justify-between border-t border-border px-4 py-4 sm:px-5">
                            <p className="font-semibold">Total</p>
                            <p className="figure-lg text-2xl">{formatCurrency(pedido.total)}</p>
                        </div>
                    </Panel>
                </div>

                <div className="space-y-5">
                    <Pago pedido={pedido} ocupado={isPending} onAbonar={() => setAbonando(true)} onPagado={() => marcarPagado(pedido)} />
                    {pedido.estatus === 'TODO' && <Cocina pedido={pedido} />}
                </div>
            </div>

            <AbonosModal open={abonando} restante={porCobrar(pedido)} onClose={() => setAbonando(false)} onAgregar={(abono) => abonar(pedido, abono)} />
            <ConfirmarDialogo
                abierto={cancelando}
                titulo={`¿Cancelar el pedido de ${pedido.cliente}?`}
                descripcion="Sale de comandas y de las entregas de la semana. Puedes reactivarlo después desde este mismo pedido."
                confirmar="Cancelar pedido"
                cancelar="Conservar pedido"
                destructivo
                onConfirmar={() => { setCancelando(false); cancelar(pedido); }}
                onCancelar={() => setCancelando(false)}
            />
        </>
    );
}
