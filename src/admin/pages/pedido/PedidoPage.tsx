import { Link, useNavigate, useParams } from "react-router";
import CustomJumbotron from "@/admin/components/CustomJumbotron";
import { PedidoForm } from "./PedidoForm";
import { usePedido } from "@/admin/hook/usePedido";
import { toast } from "sonner";
import type { Pedido } from "@/interfaces/pedidos-response";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

const PedidoPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { data: pedido, mutation } = usePedido(id || '');
  const esNuevo = id === 'new';

  const handleSubmit = async (pedidoLike: Partial<Pedido>) => {
    mutation.mutate(pedidoLike, {
      onSuccess: (data) => {
        toast.success(esNuevo ? 'Pedido registrado' : 'Pedido guardado');
        navigate(`/pedidos/detail/${data.id}`);
      },
      onError: () => {
        toast.error('No se pudo guardar el pedido. Revisa los datos e inténtalo de nuevo.');
      }
    })
  }

  if (!pedido) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      {!esNuevo && (
        <Link to={`/pedidos/detail/${pedido.id}`} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" />
          Volver al pedido
        </Link>
      )}
      <CustomJumbotron
        title={esNuevo ? 'Nuevo pedido' : `Editar pedido de ${pedido.cliente}`}
        subtitle={esNuevo ? 'Registra quién lo pide, cuándo se entrega y qué lleva.' : undefined}
      />
      <PedidoForm
        isPending={mutation.isPending}
        onSubmit={handleSubmit}
        pedido={pedido}
      />
    </div>
  )
}

export default PedidoPage;
