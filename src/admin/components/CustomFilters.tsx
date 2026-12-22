import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"
import { Buscador } from "@/components/custom/Buscador"
import { Segmento, Segmentos } from "@/components/custom/Segmentos"

const opcionesEstatus = [
    { value: 'TODO', label: 'Por hacer' },
    { value: 'DONE', label: 'Entregados' },
    { value: 'CANCELED', label: 'Cancelados' },
    { value: 'ALL', label: 'Todos' },
]

export const CustomFilters = ({ estatus }: { estatus: string }) => {
    const [searchParams, setSearchParams] = useSearchParams();
    const cliente = searchParams.get('cliente') ?? '';
    const [texto, setTexto] = useState(cliente);

    // Se busca al dejar de escribir; la URL guarda la búsqueda para poder regresar a ella
    useEffect(() => {
        const valor = texto.trim();
        if (valor === cliente) return;
        const espera = setTimeout(() => {
            setSearchParams(prev => {
                const params = new URLSearchParams(prev);
                if (valor) params.set('cliente', valor);
                else params.delete('cliente');
                // Al buscar se mira en todos los estados, salvo que después se elija uno
                params.delete('estatus');
                return params;
            }, { replace: true });
        }, valor ? 400 : 0);
        return () => clearTimeout(espera);
    }, [texto, cliente, setSearchParams]);

    const elegirEstatus = (value: string) => setSearchParams(prev => {
        const params = new URLSearchParams(prev);
        params.set('estatus', value);
        return params;
    }, { replace: true });

    return (
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <Segmentos etiqueta="Filtrar por estado">
                {opcionesEstatus.map(opcion => (
                    <Segmento key={opcion.value} activo={estatus === opcion.value} onClick={() => elegirEstatus(opcion.value)}>
                        {opcion.label}
                    </Segmento>
                ))}
            </Segmentos>
            <Buscador etiqueta="Buscar por nombre del cliente" value={texto} onChange={setTexto} className="w-full md:max-w-xs" />
        </div>
    )
}
