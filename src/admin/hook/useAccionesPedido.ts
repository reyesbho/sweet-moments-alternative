import { toast } from "sonner";
import type { Abono, Pedido } from "@/interfaces/pedidos-response";
import { formatCurrency } from "@/lib/format-currency";
import { sumaAbonos } from "@/lib/pedido";
import { useGuardarPedido } from "./usePedido";

// Cambios de un toque sobre un pedido, sin pasar por el formulario completo
export const useAccionesPedido = () => {
    const { mutateAsync, isPending } = useGuardarPedido();

    // Promesa y no callbacks de mutate: así el aviso llega aunque el renglón ya haya desaparecido
    const cambiar = async (id: string, cambios: Partial<Pedido>, mensaje: string, deshacer?: Partial<Pedido>) => {
        try {
            await mutateAsync({ id, ...cambios });
            toast.success(mensaje, deshacer && {
                action: { label: 'Deshacer', onClick: () => { cambiar(id, deshacer, 'Cambio deshecho'); } },
            });
        } catch {
            toast.error('No se guardó el cambio. Revisa la conexión e inténtalo de nuevo.');
        }
    }

    return {
        isPending,
        entregar: (p: Pedido) => cambiar(p.id, { estatus: 'DONE' }, `Pedido de ${p.cliente} entregado`, { estatus: p.estatus }),
        reabrir: (p: Pedido) => cambiar(p.id, { estatus: 'TODO' }, 'El pedido volvió a «Por hacer»', { estatus: p.estatus }),
        cancelar: (p: Pedido) => cambiar(p.id, { estatus: 'CANCELED' }, 'Pedido cancelado', { estatus: p.estatus }),
        marcarPagado: (p: Pedido) => cambiar(p.id, { estatusPago: 'PAGADO' }, 'Pedido pagado', { estatusPago: p.estatusPago }),
        // Misma regla que la app móvil: al cubrir el total queda pagado; si no, abonado
        abonar: (p: Pedido, abono: Abono) => {
            const abonos = [...(p.abonos ?? []), abono];
            const estatusPago = sumaAbonos(abonos) >= p.total ? 'PAGADO' : 'ABONADO';
            cambiar(p.id, { abonos, estatusPago }, `Abono de ${formatCurrency(abono.monto)} registrado`, { abonos: p.abonos ?? [], estatusPago: p.estatusPago });
        },
    };
}
