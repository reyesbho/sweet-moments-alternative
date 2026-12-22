import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Props {
    titulo: string,
    detalle?: ReactNode,
    // Control a la derecha del título
    accion?: ReactNode,
    // Sin relleno: para listas cuyos renglones llegan al borde
    alRas?: boolean,
    className?: string,
    children: ReactNode,
}

// Sección con título: la única forma de agrupar contenido en el portal
export const Panel = ({ titulo, detalle, accion, alRas = false, className, children }: Props) => {
    const id = useId();
    return (
        <section aria-labelledby={id} className={cn('surface overflow-clip', className)}>
            <div className={cn('flex items-start justify-between gap-4 px-4 pt-4 sm:px-5', alRas && 'border-b border-border pb-3')}>
                <div className="min-w-0">
                    <h2 id={id} className="text-base leading-snug font-semibold first-letter:uppercase">{titulo}</h2>
                    {detalle && <div className="text-sm text-muted-foreground">{detalle}</div>}
                </div>
                {accion && <div className="-my-1 shrink-0">{accion}</div>}
            </div>
            {alRas ? children : <div className="px-4 pt-3 pb-4 sm:px-5 sm:pb-5">{children}</div>}
        </section>
    );
}
