import { getInitialDateOfMonth, getEndDateOfMont, formatDateFromTimestamp } from "@/lib/format-date";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "react-router";
import { usePedidos } from "./usePedidos";

export const useCalendar = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

    const fechaInicio = searchParams.get('fechaInicio') ?? undefined;
    const fechaFin = searchParams.get('fechaFin') ?? undefined;

    // El mes se necesita completo: con una sola página faltaban entregas en el calendario
    const { pedidos, isLoading, isError, isFetching, refetch, hasNextPage, isFetchingNextPage, fetchNextPage } = usePedidos({ pageSize: 100, enabled: !!fechaInicio });

    useEffect(() => {
        if (hasNextPage && !isFetchingNextPage && !isError) fetchNextPage();
    }, [hasNextPage, isFetchingNextPage, isError, fetchNextPage]);

    useEffect(() => {
        if (fechaInicio === undefined && fechaFin == undefined) {
            setSearchParams({
                fechaInicio: getInitialDateOfMonth(new Date()),
                fechaFin: getEndDateOfMont(new Date()),
            }, { replace: true }) // sin esto, el botón Atrás regresaba siempre al calendario
        }
    }, [fechaInicio, fechaFin, setSearchParams])

    /** Agrupar pedidos por día */
    const pedidosPorFecha = useMemo(() => {
        const porHora = [...pedidos].sort((a, b) => a.fechaEntrega.seconds - b.fechaEntrega.seconds);
        return porHora.reduce<Record<string, typeof pedidos>>((acc, pedido) => {
            const key = formatDateFromTimestamp(pedido.fechaEntrega).toDateString();
            acc[key] = acc[key] ?? [];
            acc[key].push(pedido);
            return acc;
        }, {});
    }, [pedidos]);

    const handleChangeMonth = useCallback((date: Date) => {
        setSearchParams({
            fechaInicio: getInitialDateOfMonth(date),
            fechaFin: getEndDateOfMont(date),
        }, { replace: true })
    }, [setSearchParams])

    /** Pedidos del día seleccionado */
    const ordersOnSelectedDate = useMemo(() => {
        if (!selectedDate) return [];
        return pedidosPorFecha[selectedDate.toDateString()] ?? [];
    }, [selectedDate, pedidosPorFecha]);
    return { handleChangeMonth, selectedDate, setSelectedDate, pedidosPorFecha, ordersOnSelectedDate, isLoading, isError, isFetching, refetch }
}
