import { ClipboardList, SearchX } from "lucide-react"
import { Link, useSearchParams } from "react-router"
import { CustomFilters } from "@/admin/components/CustomFilters"
import { PedidosTable } from "@/admin/components/PedidosTable"
import { usePedidos } from "@/admin/hook/usePedidos"
import { EstadoError, EstadoVacio } from "@/components/custom/Aviso"
import { CustomPagination } from "@/components/custom/CustomPagination"
import { Encabezado } from "@/components/custom/Encabezado"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const PedidosPage = () => {
  const [searchParams] = useSearchParams();
  const cliente = searchParams.get('cliente');
  // Al entrar se ve lo pendiente; al buscar un cliente, todos sus pedidos
  const estatus = searchParams.get('estatus') ?? (cliente ? 'ALL' : 'TODO');
  const { pedidos, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading, isError, isFetching, refetch, totalLoaded, totalItems } =
    usePedidos({ estatusInicial: cliente ? undefined : 'TODO', pageSize: 50 });

  return (
    <>
      <Encabezado titulo="Pedidos" />
      <CustomFilters estatus={estatus} />

      {isError ? (
        <div className="surface"><EstadoError que="la lista de pedidos" onReintentar={refetch} reintentando={isFetching} /></div>
      ) : isLoading ? (
        <div className="surface divide-y divide-border" role="status" aria-label="Cargando pedidos">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="px-5 py-3.5"><Skeleton className="h-10 w-full" /></div>)}
        </div>
      ) : pedidos.length === 0 ? (
        <div className="surface">
          {cliente ? (
            <EstadoVacio icono={SearchX} titulo={`Ningún cliente empieza con «${cliente}»`}>
              La búsqueda usa el inicio del nombre, con acentos. Prueba con las primeras letras.
            </EstadoVacio>
          ) : (
            <EstadoVacio
              icono={ClipboardList}
              titulo={estatus === 'TODO' ? 'No hay pedidos por hacer' : 'No hay pedidos en este estado'}
              accion={<Button asChild><Link to="/pedidos/new">Registrar un pedido</Link></Button>}
            >
              Los pedidos que registres aparecerán aquí, ordenados por fecha de entrega.
            </EstadoVacio>
          )}
        </div>
      ) : (
        <PedidosTable pedidos={pedidos} porUrgencia={estatus === 'TODO'} />
      )}

      {!isError && (
        <CustomPagination
          hasNextPage={hasNextPage}
          fetchNextPage={fetchNextPage}
          isFetchingNextPage={isFetchingNextPage}
          totalItems={totalItems}
          totalLoaded={totalLoaded}
        />
      )}
    </>
  )
}

export default PedidosPage
