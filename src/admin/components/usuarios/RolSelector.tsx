import type { Rol } from '@/auth/interface/user.interface';
import { cn } from '@/lib/utils';
import { ROLES_INFO } from '@/lib/roles';

// Selector de dos opciones con su descripción: el rol tiene que quedar claro al elegirlo
export const RolSelector = ({ value, onChange, disabled = false }: { value: Rol | null, onChange: (rol: Rol) => void, disabled?: boolean }) => (
    <div role="radiogroup" aria-label="Rol" className="grid grid-cols-2 gap-2">
        {(Object.keys(ROLES_INFO) as Rol[]).map(rol => (
            <button
                key={rol}
                type="button"
                role="radio"
                aria-checked={value === rol}
                disabled={disabled}
                onClick={() => onChange(rol)}
                className={cn(
                    'rounded-lg border px-3 py-2 text-left transition-colors disabled:opacity-50',
                    value === rol ? 'border-cacao bg-cacao text-white' : 'border-border bg-card hover:border-caramelo'
                )}
            >
                <span className="block text-sm font-semibold">{ROLES_INFO[rol].label}</span>
                <span className={cn('block text-xs', value === rol ? 'text-white/80' : 'text-muted-foreground')}>{ROLES_INFO[rol].descripcion}</span>
            </button>
        ))}
    </div>
);
