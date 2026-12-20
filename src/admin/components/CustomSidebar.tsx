import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    useSidebar,
} from "@/components/ui/sidebar"
import { Link, useLocation } from "react-router"
import logo from '../../assets/sweet-moments.webp';
import { CalendarDays, ChefHat, ClipboardList, Home, LogOut, Package, Plus, Users, type LucideIcon } from "lucide-react";
import { useAuthStore } from "@/auth/store/auth.store";

interface MenuSidebar {
    to: string,
    title: string,
    icon: LucideIcon,
    // Rutas hijas que también marcan el menú como activo
    matchPrefix?: string,
    exclude?: string
}

const menusPedidos: MenuSidebar[] = [
    { to: '/', title: 'Inicio', icon: Home },
    { to: '/comandas', title: 'Comandas', icon: ChefHat },
    { to: '/pedidos', title: 'Pedidos', icon: ClipboardList, matchPrefix: '/pedidos/', exclude: '/pedidos/new' },
    { to: '/pedidos/new', title: 'Nuevo pedido', icon: Plus },
    { to: '/calendario', title: 'Calendario', icon: CalendarDays },
]

const menusCatalogos: MenuSidebar[] = [
    { to: '/catalogos/productos', title: 'Productos', icon: Package, matchPrefix: '/catalogos/productos/', exclude: '/catalogos/productos/new' },
    { to: '/catalogos/productos/new', title: 'Nuevo producto', icon: Plus }
]

const menusAdministracion: MenuSidebar[] = [
    { to: '/usuarios', title: 'Usuarios', icon: Users }
]

const isActive = (menu: MenuSidebar, pathname: string) => {
    if (pathname === menu.to) return true;
    if (!menu.matchPrefix || pathname === menu.exclude) return false;
    return pathname.startsWith(menu.matchPrefix);
}

const MenuGroup = ({ label, menus }: { label: string, menus: MenuSidebar[] }) => {
    const { pathname } = useLocation();
    const { setOpenMobile } = useSidebar();

    return (
        <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/55 text-xs font-medium">{label}</SidebarGroupLabel>
            <SidebarGroupContent>
                <SidebarMenu>
                    {menus.map(menu => (
                        <SidebarMenuItem key={menu.to}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive(menu, pathname)}
                                className="h-9 text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-white data-[active=true]:bg-sidebar-accent data-[active=true]:text-white data-[active=true]:shadow-[inset_3px_0_0_var(--sidebar-primary)]"
                            >
                                <Link to={menu.to} onClick={() => setOpenMobile(false)}>
                                    <menu.icon />
                                    <span>{menu.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}

export function CustomSidebar() {
    const { logout, user, isAdmin } = useAuthStore();

    return (
        <Sidebar className="border-r-0">
            <SidebarHeader className="px-4 pt-5 pb-4">
                <Link to="/" className="flex items-center gap-3 rounded-lg">
                    <img className="size-11 rounded-full bg-white object-contain p-0.5" src={logo} alt="" />
                    <span className="font-cursive text-xl leading-none text-white">Dulces Momentos</span>
                </Link>
            </SidebarHeader>
            <SidebarContent className="gap-2 px-1">
                <MenuGroup label="Pedidos" menus={menusPedidos} />
                <MenuGroup label="Catálogo" menus={menusCatalogos} />
                {isAdmin() && <MenuGroup label="Administración" menus={menusAdministracion} />}
            </SidebarContent>
            <SidebarFooter className="border-t border-sidebar-border p-3">
                {user?.email && (
                    <p className="truncate px-2 text-xs text-sidebar-foreground/60" title={user.email}>{user.email}</p>
                )}
                <SidebarMenuButton
                    onClick={logout}
                    className="h-9 text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-white"
                >
                    <LogOut />
                    <span>Cerrar sesión</span>
                </SidebarMenuButton>
            </SidebarFooter>
        </Sidebar>
    )
}
