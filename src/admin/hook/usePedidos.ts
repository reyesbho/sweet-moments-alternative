import { useInfiniteQuery, } from "@tanstack/react-query"
import { getAllPedidosAction } from "../actions/get-all-pedidos"
import { useSearchParams } from "react-router"
import { normalizeEstatus } from "@/lib/helper-estatus";
import { formatDateFromTimestamp } from "@/lib/format-date";
import type { EstatusPedido } from "@/interfaces/pedidos-response";


interface Options {
    // Estado que se usa cuando la URL no trae uno
    estatusInicial?: EstatusPedido,
    pageSize?: number,
    enabled?: boolean,
}

export const usePedidos = ({ estatusInicial, pageSize: porPagina = 15, enabled = true }: Options = {}) => {
    const [searchParams] = useSearchParams();
    const enUrl = searchParams.get('estatus');
    const estatus = enUrl ? normalizeEstatus(enUrl) : estatusInicial;
    const fechaInicio  = searchParams.get('fechaInicio') ?? undefined;
    const fechaFin  = searchParams.get('fechaFin') ?? undefined;
    const pageSize = searchParams.get('pageSize') || porPagina;
    const cliente = searchParams.get('cliente') || undefined;

    const queryPedidos = useInfiniteQuery({
        queryKey: ['pedidos', {estatus, fechaInicio, fechaFin,pageSize, cliente}],
        queryFn: ({pageParam}:{pageParam: string | undefined}) => getAllPedidosAction({
          estatus: estatus,
          fechaInicio,
          fechaFin,
          cursorFechaCreacion: pageParam,
          pageSize: isNaN(+pageSize) ? 0 : pageSize,
          cliente
        }),
        initialPageParam: undefined,
        getNextPageParam:(lastPage) => lastPage.hasMore ? lastPage.nextCursor : undefined,
        enabled,
        retry: false,
        staleTime: 1000 * 60 * 5
    })

    const newPedidos = queryPedidos.data?.pages.flatMap(p => p.pedidos);
  return {
    pedidos: newPedidos ?? [],
    totalItems: queryPedidos.data?.pages[0].totalDocs ?? 0,
    totalLoaded: newPedidos?.length ?? 0,
    fechasPedidos: newPedidos?.map(order => formatDateFromTimestamp(order.fechaEntrega)),
    ...queryPedidos}
}

