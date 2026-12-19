import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import { Search } from "lucide-react"
import { useRef, type FormEvent } from "react"
import { useSearchParams } from "react-router"

const opcionesEstatus = [
    { value: 'ALL', label: 'Todos' },
    { value: 'TODO', label: 'Por hacer' },
    { value: 'DONE', label: 'Entregados' },
    { value: 'CANCELED', label: 'Cancelados' },
]

export const CustomFilters = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const cliente = searchParams.get('cliente') ?? undefined;
    const estatus = searchParams.get('estatus') ?? 'ALL';
    const inputCliente = useRef<HTMLInputElement>(null);

    const handleSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const valor = inputCliente.current?.value.trim() ?? '';
        if (valor) searchParams.set('cliente', valor);
        else searchParams.delete('cliente');
        setSearchParams(searchParams);
    }

    const handleEstatusChange = (value: string) => {
        if (value === 'ALL') searchParams.delete('estatus');
        else searchParams.set('estatus', value);
        setSearchParams(searchParams);
    }

    return (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div role="group" aria-label="Filtrar por estado" className="inline-flex w-fit rounded-lg border border-border bg-card p-0.5">
                {opcionesEstatus.map(opcion => {
                    const activo = estatus === opcion.value;
                    return (
                        <button
                            key={opcion.value}
                            type="button"
                            aria-pressed={activo}
                            onClick={() => handleEstatusChange(opcion.value)}
                            className={cn(
                                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                                activo ? 'bg-cacao text-white' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            )}
                        >
                            {opcion.label}
                        </button>
                    );
                })}
            </div>

            <form role="search" onSubmit={handleSearch} className="relative w-full sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    ref={inputCliente}
                    type="search"
                    aria-label="Buscar por cliente"
                    placeholder="Buscar cliente y presiona Enter"
                    defaultValue={cliente}
                    className="bg-card pl-9"
                />
            </form>
        </div>
    )
}
