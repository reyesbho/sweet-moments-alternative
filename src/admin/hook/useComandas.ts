import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toast } from "sonner";
import { getAllPedidosAction } from "../actions/get-all-pedidos";
import { updateEtapaPedidoAction } from "../actions/update-pedido-cocina";
import { toApiDate } from "@/lib/format-date";
import type { EtapaPedido, Pedido, PedidosResponse } from "@/interfaces/pedidos-response";

// Etapa efectiva: los pedidos viejos no tienen etapa y cuentan como "sin empezar"
export const etapaDe = (pedido: Pedido): EtapaPedido => pedido.etapa ?? 'SIN_EMPEZAR';

// Comandas de un día, ordenadas por hora de entrega. El flujo de cocina (etapa)
// es independiente del estatus del pedido; solo se omiten cancelados y eliminados.
export const useComandas = (fecha: Date) => {
    const dia = toApiDate(fecha);
    const queryKey = ['pedidos', 'comandas', { dia }];
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey,
        queryFn: () => getAllPedidosAction({ fechaInicio: dia, fechaFin: dia, pageSize: 100 }),
        // La pantalla de cocina se queda abierta: se actualiza sola
        refetchInterval: 1000 * 60,
        refetchOnWindowFocus: true,
        staleTime: 1000 * 30,
        retry: false,
    });

    const mutation = useMutation({
        mutationFn: ({ id, etapa }: { id: string, etapa: EtapaPedido }) => updateEtapaPedidoAction(id, etapa),
        // Cambio optimista: en la tablet el toque se refleja al instante
        onMutate: async ({ id, etapa }) => {
            await queryClient.cancelQueries({ queryKey });
            const anterior = queryClient.getQueryData<PedidosResponse>(queryKey);
            queryClient.setQueryData<PedidosResponse>(queryKey, (data) => data && ({
                ...data,
                pedidos: data.pedidos.map(p => p.id === id ? { ...p, etapa } : p),
            }));
            return { anterior };
        },
        onError: (_error, _vars, context) => {
            if (context?.anterior) queryClient.setQueryData(queryKey, context.anterior);
            toast.error('No se guardó el cambio. Revisa la conexión e inténtalo de nuevo.');
        },
        onSettled: (_data, _error, { id }) => {
            queryClient.invalidateQueries({ queryKey: ['pedidos'] });
            queryClient.invalidateQueries({ queryKey: ['pedido', { id }] });
        },
    });

    const comandas = useMemo(() => {
        const porHora = (a: Pedido, b: Pedido) => a.fechaEntrega.seconds - b.fechaEntrega.seconds;
        return (query.data?.pedidos ?? [])
            .filter(p => p.estatus !== 'CANCELED' && p.estatus !== 'DELETE')
            .sort(porHora);
    }, [query.data]);

    return {
        comandas,
        isLoading: query.isLoading,
        isError: query.isError,
        isFetching: query.isFetching,
        refetch: query.refetch,
        actualizado: query.dataUpdatedAt,
        cambiarEtapa: (id: string, etapa: EtapaPedido) => mutation.mutate({ id, etapa }),
    };
}
