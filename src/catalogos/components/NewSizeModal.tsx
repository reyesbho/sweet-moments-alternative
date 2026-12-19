import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sizes, type Size } from "@/interfaces/producto";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";

interface Props {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSizeAdded: (size: Size) => void;
    existingSizes: Size[];
    editingSize?: Size | null;
}

export const NewSizeModal = ({ open = true, onOpenChange, onSizeAdded, existingSizes, editingSize }: Props) => {
    const isEditing = !!editingSize;

    const availableSizes = useMemo(() => {
        const usedSizes = new Set(existingSizes.map(s => s.size));
        return Sizes.filter(size => !usedSizes.has(size))
    }, [existingSizes])

    const { register, handleSubmit, control, formState: { errors }, reset, setValue } = useForm<Size>({
        defaultValues: {
            size: undefined,
            price: 0,
        }
    })

    useEffect(() => {
        if (isEditing && editingSize) {
            setValue('size', editingSize.size);
            setValue('price', editingSize.price);
            return;
        }
        if (availableSizes.length === 0) return;

        const defaultSize = availableSizes.includes('Por defecto')
            ? 'Por defecto'
            : availableSizes[0];

        setValue('size', defaultSize);
        setValue('price', 0);
    }, [availableSizes, setValue, editingSize, isEditing]);


    const handleSubmitLocal = (size: Size) => {
        onSizeAdded(size);
        reset();
        onOpenChange(false);
    }

    const handleClose = () => {
        reset();
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Editar precio' : 'Agregar tamaño y precio'}</DialogTitle>
                    <DialogDescription>
                        {isEditing ? `Cambia el precio del tamaño ${editingSize?.size}.` : 'Elige un tamaño y escribe su precio.'}
                    </DialogDescription>
                </DialogHeader>
                <form className="space-y-4" onSubmit={(handleSubmit(handleSubmitLocal))}>
                    <div className="space-y-1.5">
                        <Label htmlFor="size-select">Tamaño</Label>
                        <Controller
                            name="size"
                            control={control}
                            rules={{ required: true }}
                            render={({ field }) => (
                                <Select
                                    value={field.value}
                                    onValueChange={field.onChange}
                                    disabled={isEditing}
                                >
                                    <SelectTrigger id="size-select" className="w-full">
                                        <SelectValue placeholder='Seleccionar un tamaño'></SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {isEditing && editingSize
                                            ? <SelectItem value={editingSize.size}>{editingSize.size}</SelectItem>
                                            : availableSizes.map(size => (
                                                <SelectItem key={size} value={size}>{size}</SelectItem>
                                            ))
                                        }
                                    </SelectContent>
                                </Select>
                            )}
                        >
                        </Controller>
                        {errors.size && <p className="text-sm text-destructive">{errors.size.message}</p>}
                    </div>

                    <div className="space-y-1.5">
                        <Label htmlFor="size-price">Precio (MXN)</Label>
                        <Input
                            id="size-price"
                            placeholder="0.00"
                            step="0.01"
                            type="number"
                            {...register('price', { required: true, min: 1, valueAsNumber: true })}
                        />
                        {errors.price && <p className="text-sm text-destructive">Escribe un precio mayor a 0.</p>}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={handleClose}>
                            Cancelar
                        </Button>
                        <Button type="submit">
                            {isEditing ? 'Guardar precio' : 'Agregar tamaño'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
