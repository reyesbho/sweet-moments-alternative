import { useMemo, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Minus, Package, Plus } from 'lucide-react';
import type { Size } from '@/interfaces/producto';
import type { ProductoPedido } from '@/interfaces/pedidos-response';
import { v4 as uuidv4 } from 'uuid';
import { formatCurrency } from '@/lib/format-currency';
import SizeBadge from './SizeBadge';
import { categoriaLabel } from '@/lib/categoria';


interface ProductConfigModalProps {
  productoPedido: Partial<ProductoPedido>;
  open: boolean;
  onClose: () => void;
  onConfirm: (product: ProductoPedido) => void;
}


export function ProductConfigModal({
  productoPedido,
  open,
  onClose,
  onConfirm,
}: ProductConfigModalProps) {
  const { producto: product } = productoPedido;
  const [sizeSelected, setSizeSelected] = useState<Size | undefined>(productoPedido.producto?.sizes.find(size => size.size === 'Por defecto'));
  const [errorSize, setErrorSize] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const subTotal = useMemo(() => {
    if (!sizeSelected) return 0;
    return sizeSelected.price * quantity;
  }, [sizeSelected, quantity])

  const handleClose = () => {
    // Reset state when closing
    setSizeSelected({ size: 'Por defecto', price: 0 });
    setQuantity(1);
    setNotes('');
    onClose();
  };

  if (!productoPedido || !product) return null;

  const handleConfirm = () => {
    if (!sizeSelected) {
      setErrorSize('Seleccione un tamaño')
      return;
    }

    const productoFinal: ProductoPedido = {
      id: productoPedido.id ?? uuidv4(),
      producto: productoPedido.producto!,
      size: sizeSelected,
      cantidad: quantity,
      caracteristicas: notes,
      subtotal: subTotal,
    };

    onConfirm(productoFinal);

    handleClose();
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Agregar al pedido</DialogTitle>
          <DialogDescription>
            Elige tamaño y cantidad.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Product Preview */}
          <div className="flex gap-3">
            <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted">
              {product.imagen
                ? <img src={product.imagen} alt="" className="size-full object-cover" />
                : <Package className="size-6 text-muted-foreground/60" />}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">{product.name}</h3>
              <p className="text-sm text-muted-foreground">{categoriaLabel(product.category)}</p>
              {product.descripcion && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.descripcion}</p>}
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-2">
            <Label>Tamaño</Label>
            <div className="flex flex-wrap gap-2">
              {product.sizes.map((sizeOption) => {
                const isSelected = sizeSelected?.size === sizeOption.size;
                return (
                  <SizeBadge key={sizeOption?.size} size={sizeOption} isSelected={isSelected} onSelected={(sizeSelected) => {setErrorSize(''); setSizeSelected(sizeSelected);}}></SizeBadge>
                );
              })}
            </div>
            {errorSize && <p className="text-sm text-danger">Elige un tamaño.</p>}
          </div>

          {/* Quantity */}
          <div className="space-y-2">
            <Label>Cantidad</Label>
            <div className="inline-flex items-center rounded-lg border border-border">
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Quitar una pieza"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="figure w-12 text-center text-lg font-semibold" aria-live="polite">{quantity}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-lg"
                aria-label="Agregar una pieza"
                onClick={() => setQuantity(quantity + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="product-notes">
              Indicaciones <span className="font-normal text-muted-foreground">(opcional)</span>
            </Label>
            <Textarea
              id="product-notes"
              placeholder="Ej. sin nuez, letrero «Feliz cumpleaños, Ana»"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="resize-none"
            />
          </div>

          {/* Subtotal */}
          <div className="flex items-baseline justify-between border-t border-border pt-4">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="figure text-xl font-semibold">{formatCurrency(subTotal)}</span>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={handleClose}>
            Cancelar
          </Button>
          <Button
            type="button"
            onClick={handleConfirm}
          >
            Agregar al pedido
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
