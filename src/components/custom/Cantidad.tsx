import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    // Qué se cuenta, para los lectores de pantalla
    de: string,
    value: number,
    onMenos: () => void,
    onMas: () => void,
}

export const Cantidad = ({ de, value, onMenos, onMas }: Props) => (
    <div role="group" aria-label={`Cantidad de ${de}`} className="inline-flex items-center rounded-lg border border-border bg-card">
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Quitar una pieza" disabled={value <= 1} onClick={onMenos}>
            <Minus />
        </Button>
        <span className="figure min-w-8 text-center text-sm font-semibold" aria-live="polite">{value}</span>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Agregar una pieza" onClick={onMas}>
            <Plus />
        </Button>
    </div>
);
