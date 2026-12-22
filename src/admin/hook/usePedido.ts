import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { getPedidoByIdAction } from "../actions/get-pedido-dy-id";
import { createPedidoAction } from "../actions/create-pedido";

// Crear o actualizar un pedido. Con id distinto de 'new' es un PATCH: basta mandar lo que cambia
export const useGuardarPedido = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: createPedidoAction,
        onSuccess: (pedido) => {
            queryClient.invalidateQueries({ queryKey: ['pedidos'] });
            // Las cifras del mes cambian con cada pedido
            queryClient.invalidateQueries({ queryKey: ['resume'] });
            // Se espera el detalle: así la pantalla ya muestra el dato nuevo al terminar
            return queryClient.invalidateQueries({ queryKey: ['pedido', { id: pedido.id }] });
        }
    });
}

export const usePedido = (id: string) => {
    const query = useQuery({
        queryKey: ['pedido', { id }],
        queryFn: () => getPedidoByIdAction(id),
        retry: false,
        staleTime: 1000 * 60 * 5,
    })

    const mutation = useGuardarPedido();

    return { ...query, mutation }
}
