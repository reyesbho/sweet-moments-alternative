import { useQuery } from "@tanstack/react-query";
import { subDays } from "date-fns";
import { getAllPedidosAction } from "../actions/get-all-pedidos";
import { toApiDate } from "@/lib/format-date";
import { sinCerrar } from "@/lib/pedido";

// Pedidos de los últimos 30 días que siguen "por hacer" aunque su entrega ya pasó
export const useSinCerrar = () => {
    const hoy = new Date();
    const fechaInicio = toApiDate(subDays(hoy, 30));
    const fechaFin = toApiDate(subDays(hoy, 1));

    const { data } = useQuery({
        queryKey: ['pedidos', 'sin-cerrar', { fechaInicio, fechaFin }],
        queryFn: () => getAllPedidosAction({ fechaInicio, fechaFin, pageSize: 200 }),
        staleTime: 1000 * 60 * 5,
        retry: false,
        // El filtro va aquí y no en la API para usar la misma consulta por fechas que ya existe
        select: ({ pedidos }) => pedidos
            .filter(sinCerrar)
            .sort((a, b) => b.fechaEntrega.seconds - a.fechaEntrega.seconds),
    });
    return data ?? [];
}
