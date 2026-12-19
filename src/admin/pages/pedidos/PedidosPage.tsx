import { CustomFilters } from "@/admin/components/CustomFilters"
import CustomJumbotron from "@/admin/components/CustomJumbotron"
import { PedidosTable } from "@/admin/components/PedidosTable"
import { usePedidos } from "@/admin/hook/usePedidos"
import { CustomPagination } from "@/components/custom/CustomPagination"

const PedidosPage = () => {
  const { pedidos, hasNextPage, fetchNextPage, isFetchingNextPage, isLoading, totalLoaded, totalItems } = usePedidos();
  return (
    <>
      <CustomJumbotron
        title="Pedidos"
        subtitle="Busca por cliente o filtra por estado."
        showButtonNew
      />
      <CustomFilters />
      <PedidosTable pedidos={pedidos} isLoading={isLoading} />
      <CustomPagination
        hasNextPage={hasNextPage}
        fetchNextPage={fetchNextPage}
        isFetchingNextPage={isFetchingNextPage}
        totalItems={totalItems}
        totalLoaded={totalLoaded}
      />
    </>
  )
}

export default PedidosPage
