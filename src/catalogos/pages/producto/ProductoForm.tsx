import { useEffect, useMemo } from "react"
import { ImageUp, Pencil, Plus, Trash2 } from "lucide-react"
import { Controller } from "react-hook-form"
import { useNavigate } from "react-router"
import { NewCategoryModal } from "@/catalogos/components/NewCategoryModal"
import { NewSizeModal } from "@/catalogos/components/NewSizeModal"
import { useProductoForm } from "@/catalogos/hooks/useProductoForm"
import { BarraGuardar } from "@/components/custom/BarraGuardar"
import { Campo } from "@/components/custom/Campo"
import { FotoProducto } from "@/components/custom/FotoProducto"
import { Opciones } from "@/components/custom/Opciones"
import { Panel } from "@/components/custom/Panel"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useAvisoCambios } from "@/hooks/use-aviso-cambios"
import { Sizes, type Producto } from "@/interfaces/producto"
import { categoriaLabel } from "@/lib/categoria"
import { formatCurrency } from "@/lib/format-currency"

interface Props {
  producto: Producto,
  isPending: boolean,
  // Devuelve true si se guardó
  onSubmit: (productoLike: Partial<Producto>) => Promise<boolean>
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
    handleRemoveSize,
    handleSelectCategory,
    form: { handleSubmit, register, formState: { errors, isDirty }, control }
  } = useProductoForm({
    producto,
    onSubmit: async (productoLike) => {
      permitirSalida(true);
      if (!await onSubmit(productoLike)) permitirSalida(false);
    }
  });
  const { selectedImage } = productoFormState;
  const { aviso, permitirSalida } = useAvisoCambios(isDirty || !!selectedImage);

  const urlLocal = useMemo(() => selectedImage && URL.createObjectURL(selectedImage), [selectedImage]);
  useEffect(() => () => { if (urlLocal) URL.revokeObjectURL(urlLocal); }, [urlLocal]);
  const preview = urlLocal ?? producto.imagen;

  return (
    <>
      <form onSubmit={handleSubmit(handleSubmitLocal)} noValidate>
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="space-y-5">
            <Panel titulo="Datos del producto">
              <div className="space-y-4">
                <Campo id="name" label="Nombre" error={errors.name?.message}>
                  <Input
                    {...register('name', {
                      required: 'Escribe el nombre del producto.',
                      minLength: { value: 3, message: 'Usa al menos 3 letras.' },
                      maxLength: { value: 200, message: 'Usa 200 caracteres o menos.' }
                    })}
                    placeholder="Pastel de tres leches"
                    autoComplete="off"
                  />
                </Campo>
                <Campo id="description" label="Descripción" opcional error={errors.descripcion?.message}>
                  <Textarea
                    {...register('descripcion', { maxLength: { value: 200, message: 'Usa 200 caracteres o menos.' } })}
                    placeholder="Sabor, relleno, para cuántas personas…"
                    rows={3}
                  />
                </Campo>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Categoría</p>
                  <div className="flex flex-wrap gap-2">
                    <Opciones
                      etiqueta="Categoría"
                      name="categoria-producto"
                      value={categoryWatch}
                      invalido={!!errors.category}
                      onChange={(descripcion) => handleSelectCategory({ id: descripcion, descripcion })}
                      opciones={categories?.map(cat => ({ value: cat.descripcion, label: categoriaLabel(cat.descripcion) })) ?? []}
                    />
                    <Button type="button" variant="ghost" size="sm" className="rounded-full text-caramelo" onClick={() => dispatch({ type: 'OPEN_CATEGORY_MODAL' })}>
                      <Plus />
                      Nueva categoría
                    </Button>
                  </div>
                  {errors.category && <p role="alert" className="text-sm text-danger">{errors.category.message}</p>}
                </div>
              </div>
            </Panel>

            <Panel
              alRas
              titulo="Tamaños y precios"
              detalle={errors.sizes && sizesWatch.length === 0 && <p role="alert" className="text-danger">{errors.sizes.message}</p>}
              accion={
                <Button type="button" variant="outline" size="sm" disabled={sizesWatch.length >= Sizes.length} onClick={() => dispatch({ type: "OPEN_SIZE_MODAL" })}>
                  <Plus />
                  Agregar tamaño
                </Button>
              }
            >
              {sizesWatch.length > 0 ? (
                <ul className="divide-y divide-border">
                  {sizesWatch.map(size => {
                    const nombre = size.size === 'Por defecto' ? 'Tamaño único' : size.size;
                    return (
                      <li key={size.size} className="flex items-center gap-1 py-2 pr-2 pl-4 sm:pl-5">
                        <span className="flex-1 font-medium">{nombre}</span>
                        <span className="figure mr-2 font-semibold">{formatCurrency(size.price ?? 0)}</span>
                        <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground" aria-label={`Cambiar precio de ${nombre}`} onClick={() => handleEditSize(size)}><Pencil /></Button>
                        <Button type="button" variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-danger" aria-label={`Quitar ${nombre}`} onClick={() => handleRemoveSize(size)}><Trash2 /></Button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">Si el producto se vende en una sola presentación, agrega «Por defecto» con su precio.</p>
              )}
            </Panel>
          </div>

          <div className="space-y-5">
            <Panel titulo="Foto">
              <div className="flex items-center gap-4 lg:block">
                <FotoProducto src={preview} className="size-24 rounded-lg lg:aspect-square lg:size-auto lg:w-full" />
                <div className="min-w-0 flex-1 lg:mt-3">
                  <label
                    htmlFor="image-upload"
                    className="flex min-h-9 cursor-pointer items-center justify-center gap-2 rounded-md border border-border bg-card px-3 text-sm font-medium transition-colors focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-caramelo hover:bg-accent pointer-coarse:min-h-11"
                  >
                    <ImageUp className="size-4" />
                    {preview ? 'Cambiar foto' : 'Subir foto'}
                    <input id="image-upload" type="file" accept="image/png,image/jpeg,image/webp" onChange={handleFileChange} className="sr-only" />
                  </label>
                  <p className="mt-2 text-sm text-muted-foreground">PNG, JPG o WEBP de hasta 4 MB.</p>
                </div>
              </div>
            </Panel>

            <section className="surface flex items-start justify-between gap-4 p-4 sm:px-5">
              <div>
                <Label htmlFor="available" className="text-base font-semibold">Disponible</Label>
                <p id="available-ayuda" className="mt-1 text-sm text-muted-foreground">Si lo apagas, no aparece al armar un pedido.</p>
              </div>
              <Controller
                name="estatus"
                control={control}
                render={({ field }) => <Switch id="available" aria-describedby="available-ayuda" checked={field.value} onCheckedChange={field.onChange} />}
              />
            </section>
          </div>
        </div>

        <BarraGuardar guardar="Guardar producto" guardando={isPending} onCancelar={() => navigate('/catalogos/productos')} />
      </form>
      {/* La clave limpia el modal cuando la categoría ya se agregó */}
      <NewCategoryModal
        key={`categorias-${categories?.length}`}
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
      {aviso}
    </>
  )
}
