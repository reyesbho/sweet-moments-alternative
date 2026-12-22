import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
    // Lo que conviene ver al guardar (por ejemplo, el total)
    resumen?: ReactNode,
    guardar: string,
    guardando: boolean,
    onCancelar: () => void,
}

// Acciones de un formulario largo: siempre a la vista, sin tener que llegar al final
export const BarraGuardar = ({ resumen, guardar, guardando, onCancelar }: Props) => (
    <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center gap-3 border-t border-border bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:-mx-8 md:px-8">
        <div className="min-w-0 flex-1">{resumen}</div>
        <Button type="button" variant="ghost" size="lg" onClick={onCancelar} className="max-sm:px-3">Cancelar</Button>
        <Button type="submit" size="lg" disabled={guardando}>
            {guardando && <Loader2 className="animate-spin" />}
            {guardando ? 'Guardando…' : guardar}
        </Button>
    </div>
);
