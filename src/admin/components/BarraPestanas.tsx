import { Menu, Plus } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useSidebar } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";
import { estaActivo, menuComandas, menuInicio, menuPedidos, type MenuItem } from "./menus";

const pestana = 'flex min-h-14 cursor-pointer flex-col items-center justify-center gap-0.5 text-xs font-medium -outline-offset-2';

const Pestana = ({ menu, pathname }: { menu: MenuItem, pathname: string }) => {
    const activo = estaActivo(menu, pathname);
    return (
        <Link to={menu.to} aria-current={activo ? 'page' : undefined} className={cn(pestana, activo ? 'font-semibold text-cacao' : 'text-muted-foreground')}>
            <menu.icon className={cn('size-5', activo && 'text-caramelo')} />
            {menu.title}
        </Link>
    );
}

// Navegación en teléfono: lo de todos los días a un toque; el resto, en Más
export const BarraPestanas = () => {
    const { pathname } = useLocation();
    const { setOpenMobile, openMobile } = useSidebar();

    return (
        <nav aria-label="Navegación principal" className="barra-pestanas fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
            <Pestana menu={menuInicio} pathname={pathname} />
            <Pestana menu={menuPedidos} pathname={pathname} />
            <Link to="/pedidos/new" className={cn(pestana, 'text-cacao')}>
                <span className="flex h-6 w-11 items-center justify-center rounded-full bg-cacao text-white"><Plus className="size-5" /></span>
                Nuevo
            </Link>
            <Pestana menu={menuComandas} pathname={pathname} />
            <button type="button" aria-haspopup="dialog" aria-expanded={openMobile} onClick={() => setOpenMobile(true)} className={cn(pestana, 'text-muted-foreground')}>
                <Menu className="size-5" />
                Más
            </button>
        </nav>
    );
}
