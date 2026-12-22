import { useState, type FormEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Campo } from '@/components/custom/Campo';
import { Cantidad } from '@/components/custom/Cantidad';
import { FotoProducto } from '@/components/custom/FotoProducto';
import { Opciones } from '@/components/custom/Opciones';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import type { ProductoPedido } from '@/interfaces/pedidos-response';
import type { Producto, Size } from '@/interfaces/producto';
import { categoriaLabel } from '@/lib/categoria';
import { formatCurrency } from '@/lib/format-currency';

interface ProductConfigModalProps {
  // Se monta con cada producto elegido, así que siempre empieza limpio
  producto: Producto;
  onClose: () => void;
  onConfirm: (product: ProductoPedido) => void;
}

export function ProductConfigModal({ producto, onClose, onConfirm }: ProductConfigModalProps) {
  // Si solo hay un tamaño no hay nada que elegir
  const [size, setSize] = useState<Size | undefined>(
    producto.sizes.length === 1 ? producto.sizes[0] : producto.sizes.find(s => s.size === 'Por defecto')
  );
  const [error, setError] = useState(false);
  const [cantidad, setCantidad] = useState(1);
  const [notas, setNotas] = useState('');
  const subtotal = (size?.price ?? 0) * cantidad;

  const handleConfirm = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!size) {
      setError(true);
      return;
    }
    onConfirm({ id: uuidv4(), producto, size, cantidad, caracteristicas: notas, subtotal });
    onClose();
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex-row items-center gap-3">
          <FotoProducto src={producto.imagen} className="size-14 rounded-md" />
          <div className="min-w-0">
            <DialogTitle>{producto.name}</DialogTitle>
            <DialogDescription className="line-clamp-2">{producto.descripcion || categoriaLabel(producto.category)}</DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Tamaño</p>
            <Opciones
              etiqueta="Tamaño"
              name="tamano"
              variante="tarjeta"
              invalido={error}
              value={size?.size}
              onChange={(valor) => { setSize(producto.sizes.find(s => s.size === valor)); setError(false); }}
              opciones={producto.sizes.map(s => ({ value: s.size, label: s.size === 'Por defecto' ? 'Único' : s.size, detalle: formatCurrency(s.price ?? 0) }))}
            />
            {error && <p role="alert" className="text-sm text-danger">Elige un tamaño.</p>}
          </div>

          <div className="flex items-center justify-between">
            <p className="text-sm font-medium">Cantidad</p>
            <Cantidad de={producto.name} value={cantidad} onMenos={() => setCantidad(Math.max(1, cantidad - 1))} onMas={() => setCantidad(cantidad + 1)} />
          </div>

          <Campo id="product-notes" label="Indicaciones para cocina" opcional>
            <Textarea
              placeholder="Sin nuez, letrero «Feliz cumpleaños, Ana»"
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={2}
              className="resize-none"
            />
          </Campo>

          <DialogFooter>
            <Button type="button" variant="outline" size="lg" onClick={onClose}>Cancelar</Button>
            <Button type="submit" size="lg" className="figure sm:flex-1">
              Agregar{size && `, ${formatCurrency(subtotal)}`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
