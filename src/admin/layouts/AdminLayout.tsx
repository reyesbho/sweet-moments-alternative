import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import { Outlet } from "react-router"
import { CustomSidebar } from "../components/CustomSidebar"

// Layout compartido por pedidos y catálogos
const AdminLayout = () => {
  const hoy = format(new Date(), "EEEE d 'de' MMMM", { locale: es });

  return (
    <SidebarProvider>
      <CustomSidebar />
      <SidebarInset className="min-w-0 bg-background">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-sm md:px-8">
          <SidebarTrigger className="-ml-1" aria-label="Mostrar u ocultar menú" />
          <p className="text-sm text-muted-foreground first-letter:uppercase">{hoy}</p>
        </header>
        <div className="mx-auto w-full min-w-0 max-w-[1280px] flex-1 px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export default AdminLayout
