import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Campo } from '@/components/custom/Campo';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { Category } from '@/interfaces/producto';
import { aClaveCategoria, categoriaLabel } from '@/lib/categoria';

interface NewCategoryModalProps {
  open: boolean;
  onOpenChange: () => void;
  onCategoryCreated: (categoryName: Partial<Category>) => void;
  existingCategories: Category[];
  isPending?: boolean;
}

export function NewCategoryModal({ open, onOpenChange, onCategoryCreated, existingCategories, isPending = false }: NewCategoryModalProps) {
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState<string>();
  // La API guarda "rosca_reyes"; la persona escribe "Rosca reyes" y aquí se convierte
  const clave = aClaveCategoria(nombre);

  const handleClose = () => {
    setNombre('');
    setError(undefined);
    onOpenChange();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!clave) return setError('Escribe el nombre de la categoría, solo con letras.');
    if (clave.length > 20) return setError('Usa 20 letras o menos.');
    if (existingCategories.some(cat => cat.descripcion === clave)) return setError('Ya existe una categoría con ese nombre.');
    // El modal se cierra cuando la API confirma; si falla, el texto sigue aquí
    onCategoryCreated({ descripcion: clave });
  };

  return (
    <Dialog open={open} onOpenChange={(abierto) => !abierto && handleClose()}>
      <DialogContent className="sm:max-w-md" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Nueva categoría</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <Campo
            id="category-name"
            label="Nombre"
            error={error}
            ayuda={clave && categoriaLabel(clave) !== nombre.trim() ? `Se va a mostrar como «${categoriaLabel(clave)}».` : 'Por ejemplo, Gelatinas.'}
          >
            <Input value={nombre} onChange={(e) => { setNombre(e.target.value); setError(undefined); }} autoComplete="off" autoFocus />
          </Campo>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>Cancelar</Button>
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" />}
              {isPending ? 'Agregando…' : 'Agregar categoría'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
