import { Button } from '@/components/ui/button';
import { ArrowLeft, Pencil } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router';
import { usePedido } from '@/admin/hook/usePedido';
import { CustomStatusBadge, PagoBadge } from '@/admin/components/CustomStatusBadge';
import { formatDateFromTimestamp, getHourFromDate } from '@/lib/format-date';
import { CustomProductoPedidoBagde } from '@/admin/components/CustomProductoPedidoBagde';
import { formatCurrency } from '@/lib/format-currency';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { etapaPedido, tipoPagoLabel } from '@/lib/estatus';
import { Skeleton } from '@/components/ui/skeleton';
import type { ReactNode } from 'react';

const Bloque = ({ titulo, children }: { titulo: string, children: ReactNode }) => (
    <section className="surface p-5">
        <h2 className="mb-3 text-base font-semibold">{titulo}</h2>
        {children}
    </section>
);

const Dato = ({ label, children }: { label: string, children: ReactNode }) => (
    <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
        <dt className="text-muted-foreground">{label}</dt>
        <dd className="text-right font-medium">{children}</dd>
    </div>
);

export const PedidoDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { data: pedido, isLoading } = usePedido(id || '');

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-72" />
                <Skeleton className="h-64 w-full" />
            </div>
        );
    }

    if (!pedido) {
        return (
            <div className="surface px-5 py-12 text-center">
                <p className="font-medium">No encontramos este pedido</p>
                <p className="mt-1 text-sm text-muted-foreground">Puede que se haya eliminado.</p>
                <Button variant="outline" onClick={() => navigate('/pedidos')} className="mt-4">
                    <ArrowLeft />
                    Volver a pedidos
                </Button>
            </div>
        );
    }

    const entrega = formatDateFromTimestamp(pedido.fechaEntrega);
    const abonos = pedido.abonos ?? [];
    const abonado = abonos.reduce((acc, a) => acc + a.monto, 0);
    const restante = Math.max(pedido.total - abonado, 0);
    const pagado = pedido.estatusPago === 'PAGADO';
    const avance = pagado ? 100 : pedido.total > 0 ? Math.min((abonado / pedido.total) * 100, 100) : 0;

    return (
        <div>
            <Link to="/pedidos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
                <ArrowLeft className="size-4" />
                Pedidos
            </Link>

            <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-[1.75rem] leading-tight font-semibold">{pedido.cliente}</h1>
                    <p className="mt-1 text-muted-foreground first-letter:uppercase">
                        Entrega el {format(entrega, "EEEE d 'de' MMMM", { locale: es })} a las {getHourFromDate(entrega)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                        <CustomStatusBadge status={pedido.estatus} />
                        <PagoBadge status={pedido.estatusPago} />
                        {pedido.etapa && pedido.etapa !== 'SIN_EMPEZAR' && (
                            <span className="inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium">
                                Cocina: {etapaPedido[pedido.etapa].label}
                            </span>
                        )}
                    </div>
                </div>
                <Button size="lg" onClick={() => navigate(`/pedidos/${pedido.id}`)}>
                    <Pencil />
                    Editar pedido
                </Button>
            </header>

            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                <section className="surface self-start">
                    <h2 className="border-b border-border px-5 py-4 text-base font-semibold">Productos</h2>
                    <ul className="divide-y divide-border">
                        {pedido.productos.map((productoPedido) => (
                            <li key={productoPedido.id}>
                                <CustomProductoPedidoBagde productoPedido={productoPedido} />
                            </li>
                        ))}
                    </ul>
                    <div className="flex items-baseline justify-between border-t border-border bg-muted/40 px-5 py-4">
                        <p className="font-semibold">Total</p>
                        <p className="figure text-2xl font-semibold">{formatCurrency(pedido.total)}</p>
                    </div>
                </section>

                <div className="space-y-5">
                    <Bloque titulo="Pago">
                        <div className="mb-3">
                            <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={Math.round(avance)} aria-valuemin={0} aria-valuemax={100} aria-label="Avance del pago">
                                <div className="h-full rounded-full bg-pistache" style={{ width: `${avance}%` }} />
                            </div>
                        </div>
                        <dl>
                            <Dato label="Abonado"><span className="figure text-ok">{formatCurrency(pagado ? pedido.total : abonado)}</span></Dato>
                            <Dato label="Por cobrar"><span className={pagado || restante === 0 ? 'figure' : 'figure text-danger'}>{formatCurrency(pagado ? 0 : restante)}</span></Dato>
                            {pedido.tipoPago && <Dato label="Forma de pago">{tipoPagoLabel[pedido.tipoPago]}</Dato>}
                        </dl>
                        {abonos.length > 0 && (
                            <div className="mt-3 border-t border-border pt-3">
                                <h3 className="mb-1 text-sm font-medium">Abonos</h3>
                                <ul className="text-sm">
                                    {abonos.map((abono, index) => (
                                        <li key={index} className="flex justify-between py-1">
                                            <span className="text-muted-foreground">
                                                {format(formatDateFromTimestamp(abono.fecha), "d 'de' MMMM", { locale: es })}
                                            </span>
                                            <span className="figure">{formatCurrency(abono.monto)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </Bloque>

                    <Bloque titulo="Entrega">
                        <dl>
                            <Dato label="Fecha"><span className="first-letter:uppercase">{format(entrega, "EEE d MMM yyyy", { locale: es })}</span></Dato>
                            <Dato label="Hora"><span className="figure">{getHourFromDate(entrega)}</span></Dato>
                            <Dato label="Lugar">{pedido.lugarEntrega || <span className="font-normal text-muted-foreground">Sin dirección</span>}</Dato>
                        </dl>
                    </Bloque>

                    {pedido.detalles && (
                        <Bloque titulo="Notas">
                            <p className="text-sm whitespace-pre-line">{pedido.detalles}</p>
                        </Bloque>
                    )}
                </div>
            </div>
        </div>
    );
}
