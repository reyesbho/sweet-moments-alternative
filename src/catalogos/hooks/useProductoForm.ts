import { useCategories } from "@/admin/hook/useCategories";
import type { Category, Producto, Size } from "@/interfaces/producto";
import { useReducer } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { getTaskProductoFormInitialState, useProductoFormReducer } from "./reducer/useProductoFormReducer";

interface Props{
    producto: Producto,
    onSubmit: (productoLike: Partial<Producto>) => Promise<void>
}

const MAX_FOTO_MB = 4;

interface FormInputs extends Producto {
  file?: File
}
export const useProductoForm = ({producto, onSubmit}:Props) => {
  const { data: categories, mutation: mutationCatetory } = useCategories();
  const [productoFormState, dispatch] = useReducer(useProductoFormReducer, getTaskProductoFormInitialState());
  const form = useForm<FormInputs>({
    defaultValues: producto
  });
  const categoryWatch = form.watch('category');
  const sizesWatch = form.watch('sizes');

  const handleSubmitLocal = (productoLike: Producto) => {
    if(!productoLike.category) {
      form.setError('category', { message: 'Elige una categoría.' })
      return;
    }

    if (!productoLike.sizes || productoLike.sizes.length <= 0) {
      form.setError('sizes', { message: 'Agrega al menos un tamaño con su precio.' })
      return;
    };
    return onSubmit(productoLike);
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files?.[0]) return;
    // El servidor no acepta archivos más pesados; se avisa antes de llenar el resto
    if (files[0].size > MAX_FOTO_MB * 1024 * 1024) {
      toast.error(`La foto pesa más de ${MAX_FOTO_MB} MB. Elige una más ligera.`);
      e.target.value = '';
      return;
    }
    dispatch({type:'SET_IMAGE', payload: files[0]})
    form.setValue('file', files[0]);
  }

  const handleSubmitedNewCatery = async (categoryLike: Partial<Category>) => {
    mutationCatetory.mutate(categoryLike, {
      onSuccess: () => {
        toast.success('Categoría agregada');
        // Se creó para este producto: queda elegida
        if (categoryLike.descripcion) handleSelectCategory({ id: categoryLike.descripcion, descripcion: categoryLike.descripcion });
        dispatch({type: 'CLOSE_CATEGORY_MODAL'});
      },
      onError: () => {
        toast.error('No se pudo agregar la categoría. Inténtalo de nuevo.')
      }
    })
  }

  const handleSubmitNewSize = (size: Size) => {
    const isEditing = !!productoFormState.editingSize;
    const newSizes = isEditing
      ? sizesWatch.map(s => s.size === size.size ? size : s)
      : [...sizesWatch, size];
    form.setValue("sizes", newSizes, { shouldDirty: true });
    form.clearErrors("sizes");
    dispatch({type: 'CLOSE_SIZE_MODAL'});
  }

  const handleEditSize = (size: Size) => {
    dispatch({ type: 'OPEN_SIZE_MODAL_EDIT', payload: size });
  }

  const handleRemoveSize = (size: Size) => {
    form.setValue("sizes", sizesWatch.filter(s => s.size !== size.size), { shouldDirty: true });
  }

  const handleSelectCategory = (category: Category) => {
    form.setValue("category", category.descripcion, { shouldDirty: true });
    form.clearErrors("category");
  }

  return {
    categories,
    productoFormState,
    sizesWatch,
    categoryWatch,
    isCategoryPending: mutationCatetory.isPending,

    dispatch,
    handleSelectCategory,
    handleEditSize,
    handleRemoveSize,
    handleSubmitNewSize,
    handleSubmitedNewCatery,
    handleFileChange,
    handleSubmitLocal,
    form
}
}
