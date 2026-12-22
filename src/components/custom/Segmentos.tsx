import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// Contenedor de botones pegados (filtros de estado, día de comandas)
export const Segmentos = ({ etiqueta, className, children }: { etiqueta: string, className?: string, children: ReactNode }) => (
    <div role="group" aria-label={etiqueta} className={cn('flex rounded-lg bg-muted p-1', className)}>{children}</div>
);

interface SegmentoProps extends React.ComponentProps<'button'> {
    activo: boolean,
}

export const Segmento = ({ activo, className, ...props }: SegmentoProps) => (
    <button
        type="button"
        aria-pressed={activo}
        className={cn(
            'inline-flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors pointer-coarse:h-10 max-sm:px-2',
            activo ? 'bg-card text-foreground shadow-[0_0_0_1px_var(--border),0_1px_2px_rgb(43_27_17/0.08)]' : 'text-muted-foreground hover:text-foreground',
            className
        )}
        {...props}
    />
);
