import { useState } from "react";
import { Link } from "react-router";
import { EstadoError, EstadoVacio } from "@/components/custom/Aviso";
import { Buscador } from "@/components/custom/Buscador";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Producto } from "@/interfaces/producto";
import { useProductos } from "../hook/useProductos";
import { CustomProductCard } from "./CustomProductCard";
import { FiltroCategorias } from "./FiltroCategorias";

interface Props {
    handleSelecProduct: (produc: Producto) => void
}

export const CustomProductSelector = ({ handleSelecProduct }: Props) => {
    const [categoria, setCategoria] = useState<string | undefined>();
    const [busqueda, setBusqueda] = useState('');
    const { data: productos, isLoading, isError, isFetching, refetch } = useProductos({ category: categoria, name: busqueda, soloDisponibles: true });
    const filtrando = !!categoria || !!busqueda;

    if (isError) return <EstadoError que="el catálogo" onReintentar={refetch} reintentando={isFetching} className="-my-6" />;

    return (
        <div className="space-y-3">
            <Buscador etiqueta="Buscar producto" value={busqueda} onChange={setBusqueda} />
            <FiltroCategorias name="categoria-selector" value={categoria} onChange={setCategoria} />

            {isLoading ? (
                <div className="grid gap-3 sm:grid-cols-3">
                    {Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-18 sm:h-44" />)}
                </div>
            ) : productos?.length === 0 ? (
                filtrando ? (
                    <EstadoVacio
                        titulo="Ningún producto coincide"
                        accion={<Button type="button" variant="outline" size="sm" onClick={() => { setBusqueda(''); setCategoria(undefined); }}>Quitar filtros</Button>}
                        className="py-8"
                    />
                ) : (
                    <EstadoVacio titulo="No hay productos disponibles" accion={<Button asChild variant="outline"><Link to="/catalogos/productos">Ir al catálogo</Link></Button>} className="py-8">
                        Agrega un producto o márcalo como disponible para poder venderlo.
                    </EstadoVacio>
                )
            ) : (
                <ul className="grid gap-2 sm:grid-cols-3 sm:gap-3">
                    {productos?.map((product) => (
                        <li key={product.id}><CustomProductCard onSelect={handleSelecProduct} producto={product} /></li>
                    ))}
                </ul>
            )}
        </div>
    )
}
