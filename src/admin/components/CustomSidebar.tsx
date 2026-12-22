import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar"
import { Link, useLocation } from "react-router"
import logo from '../../assets/sweet-moments.webp';
import { LogOut, Plus } from "lucide-react";
import { useAuthStore } from "@/auth/store/auth.store";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { estaActivo, menuCalendario, menuComandas, menuInicio, menuPedidos, menuProductos, menuUsuarios, type MenuItem } from "./menus";

const boton = "h-9 gap-3 px-2.5 font-medium pointer-coarse:h-11 data-[active=true]:font-semibold data-[active=true]:[&>svg]:text-caramelo group-data-[collapsible=icon]:size-10! group-data-[collapsible=icon]:justify-center";

const Grupo = ({ menus }: { menus: MenuItem[] }) => {
    const { pathname } = useLocation();
    const { setOpenMobile } = useSidebar();

    return (
        <SidebarGroup className="py-1">
            <SidebarGroupContent>
                <SidebarMenu>
                    {menus.map(menu => {
                        const activo = estaActivo(menu, pathname);
                        return (
                            <SidebarMenuItem key={menu.to}>
                                <SidebarMenuButton asChild isActive={activo} tooltip={menu.title} className={boton}>
                                    <Link to={menu.to} aria-current={activo ? 'page' : undefined} onClick={() => setOpenMobile(false)}>
                                        <menu.icon />
                                        <span className="group-data-[collapsible=icon]:sr-only">{menu.title}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        );
                    })}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

export function CustomSidebar() {
    const { logout, user, isAdmin } = useAuthStore();
    const { state, isMobile, setOpenMobile } = useSidebar();
    const plegado = state === 'collapsed' && !isMobile;

    return (
        <Sidebar collapsible="icon" role="complementary" aria-label="Menú">
            <SidebarHeader className="gap-3 px-3 pt-4 pb-2 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
                <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col">
                    <Link to="/" onClick={() => setOpenMobile(false)} className="flex min-w-0 items-center gap-2.5 rounded-md" aria-label="Dulces Momentos, inicio">
                        <img className="size-9 shrink-0 rounded-full bg-white object-contain ring-1 ring-border" src={logo} alt="" />
                        <span className="font-cursive text-[1.0625rem] leading-none whitespace-nowrap text-cacao group-data-[collapsible=icon]:hidden">Dulces Momentos</span>
                    </Link>
                    {!isMobile && <SidebarTrigger className="size-8 shrink-0 text-muted-foreground" />}
                </div>
                {plegado ? (
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button asChild size="icon" className="size-10!"><Link to="/pedidos/new" aria-label="Nuevo pedido"><Plus /></Link></Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">Nuevo pedido</TooltipContent>
                    </Tooltip>
                ) : (
                    <Button asChild className="w-full"><Link to="/pedidos/new" onClick={() => setOpenMobile(false)}><Plus />Nuevo pedido</Link></Button>
                )}
            </SidebarHeader>
            <SidebarContent className="gap-0 px-1 group-data-[collapsible=icon]:px-0">
                <nav aria-label="Secciones">
                    <Grupo menus={[menuInicio, menuPedidos, menuComandas, menuCalendario]} />
                    <div aria-hidden className="mx-4 my-1 h-px bg-sidebar-border" />
                    <Grupo menus={[menuProductos, ...(isAdmin() ? [menuUsuarios] : [])]} />
                </nav>
            </SidebarContent>
            <SidebarFooter className="gap-1 border-t border-sidebar-border p-3 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-2">
                {user && (
                    <div className="min-w-0 px-2.5 py-1 leading-tight group-data-[collapsible=icon]:hidden">
                        {user.displayName && <p className="truncate text-sm font-semibold text-foreground">{user.displayName}</p>}
                        <p className="truncate text-sm" title={user.email}>{user.email}</p>
                    </div>
                )}
                <SidebarMenuButton onClick={logout} tooltip="Cerrar sesión" className={boton}>
                    <LogOut />
                    <span className="group-data-[collapsible=icon]:sr-only">Cerrar sesión</span>
                </SidebarMenuButton>
            </SidebarFooter>
        </Sidebar>
    )
}
