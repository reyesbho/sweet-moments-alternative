import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { usePedido } from "@/admin/hook/usePedido";
import { EstadoError } from "@/components/custom/Aviso";
import { Encabezado } from "@/components/custom/Encabezado";
import { Skeleton } from "@/components/ui/skeleton";
import type { Pedido } from "@/interfaces/pedidos-response";
import { PedidoForm } from "./PedidoForm";

const PedidoPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: pedido, isError, isFetching, refetch, mutation } = usePedido(id || '');
  const esNuevo = id === 'new';

  // Devuelve si se guardó, para que el formulario sepa si ya puede salir sin avisar
  const handleSubmit = async (pedidoLike: Partial<Pedido>) => {
    try {
      const data = await mutation.mutateAsync(pedidoLike);
      toast.success(esNuevo ? 'Pedido registrado' : 'Pedido guardado');
      navigate(`/pedidos/detail/${data.id}`, { replace: true });
      return true;
    } catch {
      toast.error('No se pudo guardar el pedido. Tus datos siguen aquí: revisa la conexión e inténtalo de nuevo.');
      return false;
    }
  }

  const volver = esNuevo ? { to: '/pedidos', label: 'Pedidos' } : { to: `/pedidos/detail/${id}`, label: 'Volver al pedido' };

  if (isError) {
    return (
      <>
        <Encabezado titulo="Editar pedido" volver={volver} />
        <div className="surface"><EstadoError que="el pedido" onReintentar={refetch} reintentando={isFetching} /></div>
      </>
    );
  }

  if (!pedido) {
    return (
      <div className="space-y-5" role="status" aria-label="Cargando pedido">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <>
      <Encabezado titulo={esNuevo ? 'Nuevo pedido' : `Editar pedido de ${pedido.cliente}`} volver={volver} />
      {/* La clave reinicia el formulario al pasar de un pedido a otro o a uno nuevo */}
      <PedidoForm key={pedido.id} isPending={mutation.isPending} onSubmit={handleSubmit} pedido={pedido} />
    </>
  )
}

export default PedidoPage;
