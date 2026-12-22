import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";
import { useTitulo } from "@/hooks/use-titulo";

interface Props {
    titulo: string,
    // Título de la pestaña cuando conviene que sea distinto al de la pantalla
    pestana?: string,
    detalle?: ReactNode,
    volver?: { to: string, label: string },
    acciones?: ReactNode,
}

// Encabezado de página: de dónde vengo, dónde estoy y qué puedo hacer
export const Encabezado = ({ titulo, pestana, detalle, volver, acciones }: Props) => {
    useTitulo(pestana ?? titulo);

    return (
        <header className="mb-6">
            {volver && (
                <Link to={volver.to} className="-ml-1 mb-2 inline-flex min-h-8 items-center gap-1.5 rounded-md px-1 text-sm font-medium text-muted-foreground hover:text-foreground pointer-coarse:min-h-11">
                    <ArrowLeft className="size-4" />
                    {volver.label}
                </Link>
            )}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-2xl leading-tight font-semibold break-words first-letter:uppercase md:text-[1.75rem]">{titulo}</h1>
                    {detalle && <div className="mt-1 text-muted-foreground">{detalle}</div>}
                </div>
                {acciones && <div className="flex shrink-0 items-center gap-2">{acciones}</div>}
            </div>
        </header>
    );
}
