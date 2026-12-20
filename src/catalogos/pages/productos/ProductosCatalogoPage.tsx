import CustomJumbotron from "@/admin/components/CustomJumbotron"
import { useProductos } from "@/admin/hook/useProductos"
import { ProductoCard } from "@/catalogos/components/ProductoCard"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Plus } from "lucide-react"
import { useNavigate } from "react-router"

const ProductosCatalogoPage = () => {
  const { data, isLoading } = useProductos({})
  const navigate = useNavigate();

  return (
    <>
      <CustomJumbotron
        title="Productos"
        subtitle={data ? `${data.length} ${data.length === 1 ? 'producto' : 'productos'} en el catálogo.` : 'Lo que puedes agregar a un pedido.'}
        action={
          <Button size="lg" onClick={() => navigate('/catalogos/productos/new')}>
            <Plus />
            Nuevo producto
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/5] w-full rounded-xl" />)}
        </div>
      ) : data && data.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.map((product) => <ProductoCard key={product.id} producto={product} />)}
        </div>
      ) : (
        <div className="surface px-5 py-12 text-center">
          <p className="font-medium">Aún no hay productos</p>
          <p className="mt-1 text-sm text-muted-foreground">Agrega el primero para poder usarlo en tus pedidos.</p>
        </div>
      )}
    </>
  )
}

export default ProductosCatalogoPage
