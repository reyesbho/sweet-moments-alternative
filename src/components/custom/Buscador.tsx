import { Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
    etiqueta: string,
    value: string,
    onChange: (value: string) => void,
    className?: string,
}

// Búsqueda que filtra al escribir, con botón para limpiar
export const Buscador = ({ etiqueta, value, onChange, className }: Props) => (
    <div role="search" className={cn('relative', className)}>
        <Search aria-hidden className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            aria-label={etiqueta}
            placeholder={etiqueta}
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            // Dentro de un formulario, Enter no debe enviarlo
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); if (e.key === 'Escape') onChange(''); }}
            className="pr-10 pl-9"
        />
        {value && (
            <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => onChange('')}
                className="absolute top-1/2 right-1 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
            >
                <X className="size-4" />
            </button>
        )}
    </div>
);
