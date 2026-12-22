import { useState } from "react"
import { CakeSlice, Plus, SearchX } from "lucide-react"
import { Link } from "react-router"
import { FiltroCategorias } from "@/admin/components/FiltroCategorias"
import { useProductos } from "@/admin/hook/useProductos"
import { ProductoCard } from "@/catalogos/components/ProductoCard"
import { EstadoError, EstadoVacio } from "@/components/custom/Aviso"
import { Buscador } from "@/components/custom/Buscador"
import { Encabezado } from "@/components/custom/Encabezado"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

const reja = "grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4";

const ProductosCatalogoPage = () => {
  const [busqueda, setBusqueda] = useState('');
  const [categoria, setCategoria] = useState<string | undefined>();
  const { data: productos, isLoading, isError, isFetching, refetch } = useProductos({ name: busqueda, category: categoria });
  const filtrando = !!busqueda || !!categoria;

  return (
    <>
      <Encabezado
        titulo="Productos"
        detalle="El catálogo del que se arman los pedidos."
        acciones={<Button asChild size="lg" className="max-sm:flex-1"><Link to="/catalogos/productos/new"><Plus />Nuevo producto</Link></Button>}
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <FiltroCategorias name="categoria-catalogo" value={categoria} onChange={setCategoria} />
        <Buscador etiqueta="Buscar producto" value={busqueda} onChange={setBusqueda} className="w-full shrink-0 max-lg:order-first lg:w-72" />
      </div>

      {isError ? (
        <div className="surface"><EstadoError que="el catálogo" onReintentar={refetch} reintentando={isFetching} /></div>
      ) : isLoading ? (
        <div className={reja} role="status" aria-label="Cargando productos">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-26 rounded-xl sm:h-72" />)}
        </div>
      ) : productos && productos.length > 0 ? (
        <ul className={reja}>
          {productos.map((product) => <li key={product.id}><ProductoCard producto={product} /></li>)}
        </ul>
      ) : (
        <div className="surface">
          {filtrando
            ? <EstadoVacio icono={SearchX} titulo="Ningún producto coincide" accion={<Button variant="outline" onClick={() => { setBusqueda(''); setCategoria(undefined); }}>Quitar filtros</Button>} />
            : <EstadoVacio icono={CakeSlice} titulo="Aún no hay productos" accion={<Button asChild><Link to="/catalogos/productos/new">Agregar el primero</Link></Button>}>Con productos en el catálogo ya puedes registrar pedidos.</EstadoVacio>}
        </div>
      )}
    </>
  )
}

export default ProductosCatalogoPage
