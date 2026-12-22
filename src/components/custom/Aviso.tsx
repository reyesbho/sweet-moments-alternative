import type { ReactNode } from "react";
import { CloudOff, RotateCw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
    icono?: LucideIcon,
    titulo: string,
    children?: ReactNode,
    accion?: ReactNode,
    className?: string,
}

// Estado vacío: dice qué pasa y cuál es el siguiente paso
export const EstadoVacio = ({ icono: Icono, titulo, children, accion, className }: Props) => (
    <div className={cn('flex flex-col items-center px-5 py-12 text-center', className)}>
        {Icono && <Icono aria-hidden className="mb-3 size-7 text-caramelo" strokeWidth={1.5} />}
        <p className="font-semibold">{titulo}</p>
        {children && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{children}</p>}
        {accion && <div className="mt-4">{accion}</div>}
    </div>
);

// Falla de carga: nunca se disfraza de lista vacía ni de cifras en cero
export const EstadoError = ({ que, onReintentar, reintentando = false, className }: { que: string, onReintentar: () => void, reintentando?: boolean, className?: string }) => (
    <div role="alert" className={className}>
        <EstadoVacio
            icono={CloudOff}
            titulo={`No se pudo cargar ${que}`}
            accion={
                <Button variant="outline" onClick={onReintentar} disabled={reintentando}>
                    <RotateCw className={cn(reintentando && 'animate-spin')} />
                    Reintentar
                </Button>
            }
        >
            Revisa la conexión a internet e inténtalo de nuevo.
        </EstadoVacio>
    </div>
);
