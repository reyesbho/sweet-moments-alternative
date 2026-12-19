import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import type { ReactNode } from "react"
import { useNavigate } from "react-router"

interface Props {
    title: string,
    subtitle?: string,
    showButtonNew?: boolean,
    // Acción propia de la página; reemplaza al botón de nuevo pedido
    action?: ReactNode
}

// Encabezado de página: título, una línea de contexto y la acción principal
const CustomJumbotron = ({ title, subtitle, showButtonNew = false, action }: Props) => {
    const navigate = useNavigate();

    return (
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
                <h1 className="text-[1.75rem] leading-tight font-semibold">{title}</h1>
                {subtitle && <p className="mt-1 text-muted-foreground">{subtitle}</p>}
            </div>
            {action ?? (showButtonNew &&
                <Button onClick={() => navigate('/pedidos/new')} size="lg">
                    <Plus />
                    Nuevo pedido
                </Button>
            )}
        </header>
    )
}

export default CustomJumbotron
