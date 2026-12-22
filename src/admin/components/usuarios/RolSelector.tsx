import type { Rol } from '@/auth/interface/user.interface';
import { Opciones } from '@/components/custom/Opciones';
import { ROLES_INFO } from '@/lib/roles';

// Rol con su descripción: tiene que quedar claro qué se permite al elegirlo
export const RolSelector = ({ value, onChange }: { value: Rol | null, onChange: (rol: Rol) => void }) => (
    <Opciones
        etiqueta="Rol"
        name="rol"
        variante="tarjeta"
        className="grid grid-cols-2"
        value={value}
        onChange={onChange}
        opciones={(Object.keys(ROLES_INFO) as Rol[]).map(rol => ({ value: rol, label: ROLES_INFO[rol].label, detalle: ROLES_INFO[rol].descripcion }))}
    />
);
