import { useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { useProducto } from '@/catalogos/hooks/useProducto';
import { EstadoError } from '@/components/custom/Aviso';
import { Encabezado } from '@/components/custom/Encabezado';
import { Skeleton } from '@/components/ui/skeleton';
import type { Producto } from '@/interfaces/producto';
import { ProductoForm } from './ProductoForm';

const volver = { to: '/catalogos/productos', label: 'Productos' };

const ProductoCatalogo = () => {
  const { id } = useParams();
  const { data: producto, isError, isFetching, refetch, mutation } = useProducto(id || '');
  const navigate = useNavigate();
  const esNuevo = id === 'new';

  // Devuelve si se guardó, para que el formulario sepa si ya puede salir sin avisar
  const handleSubmit = async (productoLike: Partial<Producto> & { file?: File }) => {
    try {
      await mutation.mutateAsync(productoLike);
      toast.success(esNuevo ? 'Producto creado' : 'Producto guardado');
      navigate('/catalogos/productos', { replace: true });
      return true;
    } catch {
      toast.error('No se pudo guardar el producto. Tus datos siguen aquí: revisa la conexión e inténtalo de nuevo.');
      return false;
    }
  };

  if (isError) {
    return (
      <>
        <Encabezado titulo="Producto" volver={volver} />
        <div className="surface"><EstadoError que="el producto" onReintentar={refetch} reintentando={isFetching} /></div>
      </>
    );
  }

  if (!producto) {
    return (
      <div className="space-y-5" role="status" aria-label="Cargando producto">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <>
      <Encabezado titulo={esNuevo ? 'Nuevo producto' : producto.name} volver={volver} />
      <ProductoForm key={producto.id} producto={producto} isPending={mutation.isPending} onSubmit={handleSubmit} />
    </>
  );
}

export default ProductoCatalogo;
