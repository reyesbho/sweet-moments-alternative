import { useState } from "react"
import { Outlet, useLocation } from "react-router"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import { BarraPestanas } from "../components/BarraPestanas"
import { CustomSidebar } from "../components/CustomSidebar"

// Última preferencia guardada; sin ella, en tablet el menú empieza plegado para dar espacio
const menuAbierto = () => {
  const guardado = document.cookie.match(/(?:^|; )sidebar_state=(true|false)/)?.[1];
  return guardado ? guardado === 'true' : window.innerWidth >= 1100;
}

// Layout compartido por pedidos y catálogos
const AdminLayout = () => {
  const { pathname } = useLocation();
  const [abierto] = useState(menuAbierto);
  // Comandas es un tablero: usa todo el ancho disponible en pantallas grandes
  const anchoCompleto = pathname.startsWith('/comandas');
  // En los formularios, la parte de abajo es para guardar: ahí no van las pestañas
  const esFormulario = /^\/(pedidos|catalogos\/productos)\/[^/]+$/.test(pathname);

  return (
    <SidebarProvider defaultOpen={abierto}>
      <a href="#contenido" className="sr-only z-50 rounded-md bg-cacao px-4 py-2 font-medium text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Saltar al contenido
      </a>
      <CustomSidebar />
      <SidebarInset id="contenido" tabIndex={-1} className="min-w-0 outline-none">
        <div className={cn(
          'mx-auto w-full min-w-0 flex-1 px-4 pt-5 md:px-8 md:pt-8',
          !anchoCompleto && 'max-w-[1240px]',
          !esFormulario && 'pb-24 md:pb-10'
        )}>
          <Outlet />
        </div>
      </SidebarInset>
      {!esFormulario && <BarraPestanas />}
    </SidebarProvider>
  )
}

export default AdminLayout
