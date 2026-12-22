import { CakeSlice } from "lucide-react";
import { cn } from "@/lib/utils";

// Foto de producto con respaldo: muchos productos todavía no tienen imagen
export const FotoProducto = ({ src, className, apagada = false }: { src?: string | null, className?: string, apagada?: boolean }) => (
    <div className={cn('flex shrink-0 items-center justify-center overflow-hidden bg-muted', className)}>
        {src
            ? <img src={src} alt="" loading="lazy" className={cn('size-full object-cover', apagada && 'opacity-50 grayscale')} />
            : <CakeSlice aria-hidden className="size-1/3 max-h-10 min-h-4 text-input" strokeWidth={1.25} />}
    </div>
);
