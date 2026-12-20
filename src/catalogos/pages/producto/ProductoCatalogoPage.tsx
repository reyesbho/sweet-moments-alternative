import { Link, useNavigate, useParams } from 'react-router';
import { useProducto } from '@/catalogos/hooks/useProducto';
import CustomJumbotron from '@/admin/components/CustomJumbotron';
import { ProductoForm } from './ProductoForm';
import type { Producto } from '@/interfaces/producto';
import { toast } from 'sonner';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft } from 'lucide-react';

const ProductoCatalogo = () => {
  const { id } = useParams();
  const { data: producto, mutation } = useProducto(id || '');
  const navigate = useNavigate();
  const esNuevo = id === 'new';

  const handleSubmit = async (productoLike: Partial<Producto> & { file?: File }) => {
    mutation.mutate(productoLike, {
      onSuccess: (producto) => {
        toast.success(esNuevo ? 'Producto creado' : 'Producto guardado');
        navigate(`/catalogos/productos/${producto.id}`);
      },
      onError: () => {
        toast.error('No se pudo guardar el producto. Revisa los datos e inténtalo de nuevo.');
      }
    })
  };

  if (!producto) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div>
      <Link to="/catalogos/productos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" />
        Productos
      </Link>
      <CustomJumbotron
        title={esNuevo ? 'Nuevo producto' : producto.name}
        subtitle={esNuevo ? 'Agrégalo al catálogo para usarlo en tus pedidos.' : 'Edita sus datos, precios y disponibilidad.'}
      />
      <ProductoForm
        producto={producto}
        isPending={mutation.isPending}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default ProductoCatalogo;
