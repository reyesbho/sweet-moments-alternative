import type { Rol } from '@/auth/interface/user.interface';

export const ROLES_INFO: Record<Rol, { label: string, descripcion: string }> = {
    usuario: { label: 'Usuario', descripcion: 'Pedidos, comandas, calendario y catálogo' },
    admin: { label: 'Admin', descripcion: 'Todo, y además gestiona usuarios' },
};
