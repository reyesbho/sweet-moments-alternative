import { CalendarDays, CakeSlice, ChefHat, ClipboardList, Home, Users, type LucideIcon } from "lucide-react";

export interface MenuItem {
    to: string,
    title: string,
    icon: LucideIcon,
    // Rutas hijas que también marcan el menú como activo
    matchPrefix?: string,
    exclude?: string
}

export const menuInicio: MenuItem = { to: '/', title: 'Inicio', icon: Home };
export const menuPedidos: MenuItem = { to: '/pedidos', title: 'Pedidos', icon: ClipboardList, matchPrefix: '/pedidos/', exclude: '/pedidos/new' };
export const menuComandas: MenuItem = { to: '/comandas', title: 'Comandas', icon: ChefHat };
export const menuCalendario: MenuItem = { to: '/calendario', title: 'Calendario', icon: CalendarDays };
export const menuProductos: MenuItem = { to: '/catalogos/productos', title: 'Productos', icon: CakeSlice, matchPrefix: '/catalogos/productos/' };
export const menuUsuarios: MenuItem = { to: '/usuarios', title: 'Usuarios', icon: Users };

export const estaActivo = (menu: MenuItem, pathname: string) => {
    if (pathname === menu.to) return true;
    if (!menu.matchPrefix || pathname === menu.exclude) return false;
    return pathname.startsWith(menu.matchPrefix);
}
