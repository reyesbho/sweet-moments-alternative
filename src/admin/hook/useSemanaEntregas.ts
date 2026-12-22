import { useQuery } from "@tanstack/react-query";
import { addDays, isSameDay, startOfDay } from "date-fns";
import { useMemo } from "react";
import { getAllPedidosAction } from "../actions/get-all-pedidos";
import { formatDateFromTimestamp, toApiDate } from "@/lib/format-date";
import type { Pedido } from "@/interfaces/pedidos-response";

export interface DiaEntregas {
    fecha: Date,
    pedidos: Pedido[]
}

// Entregas de hoy y los 6 días siguientes, agrupadas por día y ordenadas por hora
export const useSemanaEntregas = () => {
    const inicio = startOfDay(new Date());
    const fin = addDays(inicio, 6);
    const fechaInicio = toApiDate(inicio);
    const fechaFin = toApiDate(fin);

    const query = useQuery({
        queryKey: ['pedidos', 'semana', { fechaInicio, fechaFin }],
        queryFn: () => getAllPedidosAction({ fechaInicio, fechaFin, pageSize: 100 }),
        staleTime: 1000 * 60 * 5,
        retry: false
    });

    const dias = useMemo<DiaEntregas[]>(() => {
        const pedidos = (query.data?.pedidos ?? []).filter(p => p.estatus !== 'CANCELED');
        return Array.from({ length: 7 }, (_, i) => {
            const fecha = addDays(inicio, i);
            const delDia = pedidos
                .filter(p => isSameDay(formatDateFromTimestamp(p.fechaEntrega), fecha))
                .sort((a, b) => a.fechaEntrega.seconds - b.fechaEntrega.seconds);
            return { fecha, pedidos: delDia };
        });
        // inicio cambia solo de un día a otro; fechaInicio lo representa
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [query.data, fechaInicio]);

    return { dias, isLoading: query.isLoading, isError: query.isError, isFetching: query.isFetching, refetch: query.refetch };
}
