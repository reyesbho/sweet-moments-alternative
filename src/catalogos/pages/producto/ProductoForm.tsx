import SizeBadge from "@/admin/components/SizeBadge"
import { NewCategoryModal } from "@/catalogos/components/NewCategoryModal"
import { NewSizeModal } from "@/catalogos/components/NewSizeModal"
import { useProductoForm } from "@/catalogos/hooks/useProductoForm"
import { ErroItem } from "@/components/custom/ErrorItem"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import type { Producto } from "@/interfaces/producto"
import { categoriaLabel } from "@/lib/categoria"
import { cn } from "@/lib/utils"
import { ImageUp, Loader2, Package, Plus } from "lucide-react"
import { Controller } from "react-hook-form"
import { useNavigate } from "react-router"

interface Props {
  producto: Producto,
  isPending: boolean,
  onSubmit: (productoLike: Partial<Producto>) => Promise<void>
}

export const ProductoForm = ({ producto, isPending, onSubmit }: Props) => {
  const navigate = useNavigate();
  const {
    dispatch,
    sizesWatch,
    categoryWatch,
    categories,
    handleSubmitLocal,
    productoFormState,
    isCategoryPending,
    handleFileChange,
    handleSubmitedNewCatery,
    handleSubmitNewSize,
    handleEditSize,
    handleSelectCategory,
    form: { handleSubmit, register, formState: { errors }, control }
  } = useProductoForm({ producto, onSubmit });

  const preview = productoFormState.selectedImage
    ? URL.createObjectURL(productoFormState.selectedImage)
    : producto?.imagen;

  return (
    <>
      <form onSubmit={handleSubmit(handleSubmitLocal)} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[18rem_minmax(0,1fr)]">
        {/* Imagen y disponibilidad */}
        <div className="space-y-5 lg:sticky lg:top-20">
          <section className="surface p-4">
            <h2 className="mb-3 text-base font-semibold">Foto</h2>
            <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-muted/60">
              {preview
                ? <img src={preview} alt="Vista previa del producto" className="size-full object-cover" />
                : <Package className="size-12 text-muted-foreground/40" />}
            </div>
            <label
              htmlFor="image-upload"
              className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:bg-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-caramelo"
            >
              <ImageUp className="size-4" />
              {preview ? 'Cambiar foto' : 'Subir foto'}
              <input
                id="image-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
            <p className="mt-2 text-center text-xs text-muted-foreground">PNG, JPG o WEBP de hasta 2 MB.</p>
          </section>

          <section className="surface flex items-start justify-between gap-4 p-4">
            <div>
              <Label htmlFor="available" className="text-base font-semibold">Disponible</Label>
              <p className="mt-0.5 text-sm text-muted-foreground">Si lo apagas, no aparece al armar un pedido.</p>
            </div>
            <Controller
              name="estatus"
              control={control}
              render={({ field }) => (
                <Switch
                  id="available"
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="mt-1"
                />
              )}
            />
          </section>
        </div>

        {/* Datos del producto */}
        <div className="space-y-5">
          <section className="surface space-y-4 p-5">
            <h2 className="text-base font-semibold">Datos del producto</h2>
            <div className="space-y-1.5">
              <Label htmlFor="name">Nombre</Label>
              <Input
                id="name"
                {...register('name', { required: { value: true, message: 'Escribe el nombre del producto.' }, maxLength: { value: 200, message: 'Usa 200 caracteres o menos.' } })}
                aria-invalid={!!errors.name}
                placeholder="Ej. Pastel de tres leches"
              />
              <ErroItem error={errors.name} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="description">Descripción <span className="font-normal text-muted-foreground">(opcional)</span></Label>
              <Textarea
                id="description"
                {...register('descripcion', { maxLength: { value: 200, message: 'Usa 200 caracteres o menos.' } })}
                placeholder="Sabor, relleno, para cuántas personas…"
                rows={3}
              />
              <ErroItem error={errors.descripcion} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label id="categoria-label">Categoría</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label="Nueva categoría"
                  title="Nueva categoría"
                  onClick={() => dispatch({ type: 'OPEN_CATEGORY_MODAL' })}
                >
                  <Plus />
                </Button>
              </div>
              <div role="radiogroup" aria-labelledby="categoria-label" className="flex flex-wrap gap-1.5">
                {categories?.map(cat => {
                  const isSelected = categoryWatch === cat.descripcion;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectCategory(cat)}
                      className={cn(
                        'rounded-full border px-3 py-1 text-sm transition-colors',
                        isSelected ? 'border-cacao bg-cacao text-white' : 'border-border bg-card text-muted-foreground hover:border-caramelo/50 hover:text-foreground'
                      )}
                    >
                      {categoriaLabel(cat.descripcion)}
                    </button>
                  )
                })}
              </div>
              <ErroItem error={errors.category} />
            </div>
          </section>

          <section className="surface p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold">Tamaños y precios</h2>
                <p className="text-sm text-muted-foreground">Toca un tamaño para cambiar su precio.</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => dispatch({ type: "OPEN_SIZE_MODAL" })}>
                <Plus />
                Agregar tamaño
              </Button>
            </div>
            {sizesWatch.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {sizesWatch.map(size => (
                  <SizeBadge key={size.size} size={size} onSelected={handleEditSize} />
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-lg border border-dashed border-input px-4 py-5 text-center text-sm text-muted-foreground">
                Agrega al menos un tamaño con su precio.
              </p>
            )}
          </section>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" size="lg" className="bg-card" onClick={() => navigate('/catalogos/productos')}>
              Cancelar
            </Button>
            <Button disabled={isPending} type="submit" size="lg">
              {isPending && <Loader2 className="animate-spin" />}
              {isPending ? 'Guardando…' : 'Guardar producto'}
            </Button>
          </div>
        </div>
      </form>
      <NewCategoryModal
        open={productoFormState.showNewCategoryModal}
        onOpenChange={() => dispatch({ type: 'CLOSE_CATEGORY_MODAL' })}
        existingCategories={categories || []}
        onCategoryCreated={handleSubmitedNewCatery}
        isPending={isCategoryPending}
      />
      <NewSizeModal
        open={productoFormState.showNewSizeModal}
        onOpenChange={() => dispatch({ type: 'CLOSE_SIZE_MODAL' })}
        existingSizes={sizesWatch}
        onSizeAdded={handleSubmitNewSize}
        editingSize={productoFormState.editingSize}
      />
    </>
  )
}
