import { Button } from "@/components/ui/button";
import { TableHeader, TableRow, TableHead, TableBody, TableCell, Table } from "@/components/ui/table";
import { formatCurrency } from "@/lib/format-currency";
import { Link, useNavigate } from "react-router";
import { CustomStatusBadge, PagoBadge } from "./CustomStatusBadge";
import { Eye, MoreHorizontal, Pencil } from "lucide-react";
import type { Pedido } from "@/interfaces/pedidos-response";
import { formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { tipoPagoLabel } from "@/lib/estatus";

const piezas = (pedido: Pedido) => pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);

const Entrega = ({ pedido }: { pedido: Pedido }) => {
    const fecha = formatDateFromTimestamp(pedido.fechaEntrega);
    return (
        <>
            <span className="block first-letter:uppercase">{format(fecha, "EEE d MMM", { locale: es })}</span>
            <span className="figure block text-sm text-muted-foreground">{getHourFromDate(fecha)}</span>
        </>
    );
}

interface Props {
    pedidos: Pedido[],
    isLoading?: boolean
}

export const PedidosTable = ({ pedidos, isLoading = false }: Props) => {
    const navigate = useNavigate();

    if (isLoading) {
        return (
            <div className="surface space-y-3 p-5">
                {Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
            </div>
        );
    }

    if (pedidos.length === 0) {
        return (
            <div className="surface px-5 py-12 text-center">
                <p className="font-medium">No hay pedidos que coincidan</p>
                <p className="mt-1 text-sm text-muted-foreground">Cambia los filtros o registra un pedido nuevo.</p>
            </div>
        );
    }

    return (
        <div className="surface overflow-hidden">
            {/* Pantallas chicas: lista apilada */}
            <ul className="divide-y divide-border md:hidden">
                {pedidos.map(pedido => (
                    <li key={pedido.id}>
                        <Link to={`/pedidos/detail/${pedido.id}`} className="flex items-start justify-between gap-3 px-4 py-3 hover:bg-accent/60">
                            <div className="min-w-0">
                                <p className="truncate font-medium">{pedido.cliente}</p>
                                <div className="text-sm text-muted-foreground"><Entrega pedido={pedido} /></div>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                    <CustomStatusBadge status={pedido.estatus} />
                                    <PagoBadge status={pedido.estatusPago} />
                                </div>
                            </div>
                            <p className="figure shrink-0 font-semibold">{formatCurrency(pedido.total)}</p>
                        </Link>
                    </li>
                ))}
            </ul>

            {/* Escritorio: tabla */}
            <Table className="hidden md:table">
                <TableHeader>
                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                        <TableHead className="pl-5">Cliente</TableHead>
                        <TableHead>Entrega</TableHead>
                        <TableHead className="text-right">Piezas</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead>Estado</TableHead>
                        <TableHead>Pago</TableHead>
                        <TableHead className="w-12 pr-5"><span className="sr-only">Acciones</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pedidos.map((pedido) => (
                        <TableRow
                            key={pedido.id}
                            className="cursor-pointer hover:bg-accent/60"
                            onClick={() => navigate(`/pedidos/detail/${pedido.id}`)}
                        >
                            <TableCell className="max-w-64 py-3 pl-5">
                                <Link
                                    to={`/pedidos/detail/${pedido.id}`}
                                    onClick={(e) => e.stopPropagation()}
                                    className="block truncate font-medium hover:underline underline-offset-4"
                                >
                                    {pedido.cliente}
                                </Link>
                                {pedido.lugarEntrega && <span className="block truncate text-sm text-muted-foreground">{pedido.lugarEntrega}</span>}
                            </TableCell>
                            <TableCell className="py-3"><Entrega pedido={pedido} /></TableCell>
                            <TableCell className="figure py-3 text-right">{piezas(pedido)}</TableCell>
                            <TableCell className="figure py-3 text-right font-semibold">{formatCurrency(pedido.total)}</TableCell>
                            <TableCell className="py-3"><CustomStatusBadge status={pedido.estatus} /></TableCell>
                            <TableCell className="py-3">
                                <PagoBadge status={pedido.estatusPago} />
                                <span className="mt-1 block text-xs text-muted-foreground">
                                    {tipoPagoLabel[pedido.tipoPago ?? 'EFECTIVO']}
                                </span>
                            </TableCell>
                            <TableCell className="py-3 pr-5 text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon-sm" aria-label={`Acciones del pedido de ${pedido.cliente}`}>
                                            <MoreHorizontal />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenuItem onClick={() => navigate(`/pedidos/detail/${pedido.id}`)}>
                                            <Eye />
                                            Ver detalle
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => navigate(`/pedidos/${pedido.id}`)}>
                                            <Pencil />
                                            Editar pedido
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
