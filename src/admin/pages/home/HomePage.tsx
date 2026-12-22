import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Encabezado } from "@/components/custom/Encabezado";
import { PedidosSinCerrar } from "@/admin/components/PedidosSinCerrar";
import { ResumenMes } from "@/admin/components/ResumenMes";
import { SemanaEntregas } from "@/admin/components/SemanaEntregas";
import { useAccionesPedido } from "@/admin/hook/useAccionesPedido";
import { useSemanaEntregas } from "@/admin/hook/useSemanaEntregas";
import { useSinCerrar } from "@/admin/hook/useSinCerrar";

const HomePage = () => {
  const { dias, isLoading, isError } = useSemanaEntregas();
  const sinCerrar = useSinCerrar();
  const { entregar, isPending } = useAccionesPedido();

  const hoy = dias[0];
  const pendientes = hoy.pedidos.filter(p => p.estatus !== 'DONE').length;
  const detalle = isLoading || isError ? 'Entregas de la semana'
    : hoy.pedidos.length === 0 ? 'Hoy no hay entregas.'
      : pendientes === 0 ? 'Ya salieron todas las entregas de hoy.'
        : `${pendientes === 1 ? 'Falta 1 entrega' : `Faltan ${pendientes} entregas`} por salir hoy.`;

  return (
    <>
      <Encabezado titulo={format(hoy.fecha, "EEEE d 'de' MMMM", { locale: es })} pestana="Inicio" detalle={detalle} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <SemanaEntregas />
        <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2 xl:grid-cols-1">
          <PedidosSinCerrar pedidos={sinCerrar} onEntregar={entregar} ocupado={isPending} />
          <ResumenMes />
        </div>
      </div>
    </>
  )
}

export default HomePage
