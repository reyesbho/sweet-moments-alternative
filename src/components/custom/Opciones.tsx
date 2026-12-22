import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface Opcion<T extends string> {
    value: T,
    label: string,
    detalle?: ReactNode,
}

interface Props<T extends string> {
    // Nombre accesible del grupo
    etiqueta: string,
    name: string,
    value: T | undefined | null,
    opciones: Opcion<T>[],
    onChange: (value: T) => void,
    // chip: filtros y categorías. tarjeta: opciones con precio o descripción
    variante?: 'chip' | 'tarjeta',
    className?: string,
    invalido?: boolean,
}

// Elegir una de varias. Son radios nativos: flechas, foco y lector de pantalla funcionan solos
export function Opciones<T extends string>({ etiqueta, name, value, opciones, onChange, variante = 'chip', className, invalido }: Props<T>) {
    return (
        <div role="radiogroup" aria-label={etiqueta} aria-invalid={invalido} className={cn('flex flex-wrap gap-2', className)}>
            {opciones.map(opcion => (
                <label
                    key={opcion.value}
                    className={cn(
                        'relative cursor-pointer border border-border bg-card transition-colors select-none hover:border-input',
                        'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-caramelo',
                        variante === 'chip'
                            ? 'inline-flex min-h-8 items-center rounded-full px-3.5 text-sm font-medium text-muted-foreground has-checked:border-cacao has-checked:bg-cacao has-checked:text-white pointer-coarse:min-h-11'
                            : 'min-w-28 rounded-lg px-3 py-2.5 has-checked:border-cacao has-checked:bg-accent has-checked:ring-1 has-checked:ring-cacao'
                    )}
                >
                    <input
                        type="radio"
                        name={name}
                        value={opcion.value}
                        checked={value === opcion.value}
                        onChange={() => onChange(opcion.value)}
                        className="absolute inset-0 cursor-pointer opacity-0"
                    />
                    <span className={cn(variante === 'tarjeta' && 'block text-sm font-semibold')}>{opcion.label}</span>
                    {opcion.detalle && <span className="figure block text-sm text-muted-foreground">{opcion.detalle}</span>}
                </label>
            ))}
        </div>
    );
}
