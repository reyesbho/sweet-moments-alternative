import { Fragment, useState } from "react";
import { Link, useNavigate } from "react-router";
import { addDays, format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { Check, Eye, MoreHorizontal, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { TableHeader, TableRow, TableHead, TableBody, TableCell, Table } from "@/components/ui/table";
import type { Pedido } from "@/interfaces/pedidos-response";
import { tipoPagoLabel } from "@/lib/estatus";
import { formatCurrency } from "@/lib/format-currency";
import { getHourFromDate } from "@/lib/format-date";
import { entregaDe, piezasLabel, resumenProductos } from "@/lib/pedido";
import { useAccionesPedido } from "../hook/useAccionesPedido";
import { Cobro, EstadoPedido } from "./CustomStatusBadge";
import { RenglonPedido } from "./RenglonPedido";

interface Grupo {
    titulo: string | null,
    pedidos: Pedido[],
}

// Lo pendiente se lee por urgencia; lo cerrado, de lo más nuevo a lo más viejo
const agrupar = (pedidos: Pedido[], porUrgencia: boolean, hoy: Date): Grupo[] => {
    const orden = [...pedidos].sort((a, b) => (a.fechaEntrega.seconds - b.fechaEntrega.seconds) * (porUrgencia ? 1 : -1));
    if (!porUrgencia) return [{ titulo: null, pedidos: orden }];

    const manana = addDays(hoy, 1), pasado = addDays(hoy, 2), semana = addDays(hoy, 7);
    const entre = (desde: Date | null, hasta: Date | null) => orden.filter(p => {
        const fecha = entregaDe(p);
        return (!desde || fecha >= desde) && (!hasta || fecha < hasta);
    });
    return [
        { titulo: 'Sin cerrar, su entrega ya pasó', pedidos: entre(null, hoy) },
        { titulo: 'Hoy', pedidos: entre(hoy, manana) },
        { titulo: 'Mañana', pedidos: entre(manana, pasado) },
        { titulo: 'Próximos 7 días', pedidos: entre(pasado, semana) },
        { titulo: 'Más adelante', pedidos: entre(semana, null) },
    ].filter(g => g.pedidos.length > 0);
}

interface Props {
    pedidos: Pedido[],
    porUrgencia: boolean,
}

export const PedidosTable = ({ pedidos, porUrgencia }: Props) => {
    const navigate = useNavigate();
    const { entregar } = useAccionesPedido();
    const [hoy] = useState(() => startOfDay(new Date()));
    const grupos = agrupar(pedidos, porUrgencia, hoy);

    return (
        <div className="surface overflow-clip">
            {/* Teléfono y tablet vertical: lista */}
            <div className="lg:hidden">
                {grupos.map(({ titulo, pedidos }) => (
                    <section key={titulo ?? 'todos'} aria-label={titulo ?? 'Pedidos'} className="not-first:border-t not-first:border-border">
                        {titulo && <h2 className="bg-muted px-4 py-2 font-sans text-sm font-semibold tracking-normal sm:px-5">{titulo}</h2>}
                        <ul className="divide-y divide-border">
                            {pedidos.map(pedido => <li key={pedido.id}><RenglonPedido pedido={pedido} conFecha /></li>)}
                        </ul>
                    </section>
                ))}
            </div>

            {/* Escritorio: tabla */}
            <Table className="hidden table-fixed lg:table">
                <TableHeader>
                    <TableRow className="hover:bg-transparent">
                        <TableHead className="w-32 pl-5">Entrega</TableHead>
                        <TableHead className="w-[26%]">Cliente</TableHead>
                        <TableHead>Productos</TableHead>
                        <TableHead className="w-32">Estado</TableHead>
                        <TableHead className="w-32">Cobro</TableHead>
                        <TableHead className="w-28 text-right">Total</TableHead>
                        <TableHead className="w-14 pr-3"><span className="sr-only">Acciones</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {grupos.map(({ titulo, pedidos }) => (
                        <Fragment key={titulo ?? 'todos'}>
                            {titulo && (
                                <TableRow className="bg-muted hover:bg-muted">
                                    <th scope="colgroup" colSpan={7} className="px-5 py-2 text-left text-sm font-semibold">
                                        {titulo} <span className="figure ml-1 font-normal text-muted-foreground">{pedidos.length}</span>
                                    </th>
                                </TableRow>
                            )}
                            {pedidos.map((pedido) => {
                                const entrega = entregaDe(pedido);
                                return (
                                    <TableRow key={pedido.id} className="cursor-pointer" onClick={() => navigate(`/pedidos/detail/${pedido.id}`)}>
                                        <TableCell className="py-3 pl-5">
                                            <span className="block font-medium first-letter:uppercase">{format(entrega, "EEE d MMM", { locale: es })}</span>
                                            <span className="figure text-muted-foreground">{getHourFromDate(entrega)}</span>
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <Link
                                                to={`/pedidos/detail/${pedido.id}`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="block truncate font-semibold underline-offset-4 hover:underline"
                                            >
                                                {pedido.cliente}
                                            </Link>
                                            {pedido.lugarEntrega && <span className="block truncate text-muted-foreground">{pedido.lugarEntrega}</span>}
                                        </TableCell>
                                        <TableCell className="py-3">
                                            <span className="block truncate" title={resumenProductos(pedido)}>{resumenProductos(pedido)}</span>
                                            <span className="figure text-muted-foreground">{piezasLabel(pedido)}</span>
                                        </TableCell>
                                        <TableCell className="py-3"><EstadoPedido pedido={pedido} /></TableCell>
                                        <TableCell className="py-3">
                                            <Cobro pedido={pedido} className="block" />
                                            <span className="text-muted-foreground">{tipoPagoLabel[pedido.tipoPago ?? 'EFECTIVO']}</span>
                                        </TableCell>
                                        <TableCell className="figure py-3 text-right font-semibold">{formatCurrency(pedido.total)}</TableCell>
                                        <TableCell className="py-3 pr-3 text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                                    <Button variant="ghost" size="icon-sm" aria-label={`Acciones del pedido de ${pedido.cliente}`}>
                                                        <MoreHorizontal />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenuItem onSelect={() => navigate(`/pedidos/detail/${pedido.id}`)}><Eye />Ver detalle</DropdownMenuItem>
                                                    <DropdownMenuItem onSelect={() => navigate(`/pedidos/${pedido.id}`)}><Pencil />Editar pedido</DropdownMenuItem>
                                                    {pedido.estatus === 'TODO' && (
                                                        <>
                                                            <DropdownMenuSeparator />
                                                            <DropdownMenuItem onSelect={() => entregar(pedido)}><Check />Marcar entregado</DropdownMenuItem>
                                                        </>
                                                    )}
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </Fragment>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
