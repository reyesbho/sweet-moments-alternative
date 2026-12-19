import CustomJumbotron from "@/admin/components/CustomJumbotron"
import { PedidosTable } from "@/admin/components/PedidosTable";
import { ResumenMes } from "@/admin/components/ResumenMes";
import { SemanaEntregas } from "@/admin/components/SemanaEntregas";
import { usePedidos } from "@/admin/hook/usePedidos";
import { Link } from "react-router"

const HomePage = () => {
  const { pedidos, isLoading } = usePedidos();

  return (
    <>
      <CustomJumbotron
        title="Inicio"
        subtitle="Lo que hay que entregar esta semana y cómo va el mes."
        showButtonNew
      />

      <div className="space-y-6">
        <SemanaEntregas />
        <ResumenMes />

        <section aria-labelledby="recientes-titulo">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 id="recientes-titulo" className="text-lg font-semibold">Pedidos recientes</h2>
            <Link to="/pedidos" className="text-sm font-medium text-caramelo underline-offset-4 hover:underline">
              Ver todos los pedidos
            </Link>
          </div>
          <PedidosTable pedidos={pedidos} isLoading={isLoading} />
        </section>
      </div>
    </>
  )
}

export default HomePage
