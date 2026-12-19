import { momentsApi } from "@/api/moments.api"
import type { EtapaPedido, Pedido } from "@/interfaces/pedidos-response"

// La cocina solo mueve la etapa; el estatus del pedido se maneja en su propio flujo
export const updateEtapaPedidoAction = async (id: string, etapa: EtapaPedido): Promise<Pedido> => {
    try {
        // Endpoint propio e idempotente: repetir la misma etapa no cambia nada
        const { data } = await momentsApi.put<Pedido>(`/pedidos/${id}/etapa`, { etapa });
        return data;
    } catch {
        throw new Error('No se pudo actualizar la etapa del pedido');
    }
}
