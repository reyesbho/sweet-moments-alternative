import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface Props {
    id: string,
    label: string,
    opcional?: boolean,
    ayuda?: ReactNode,
    error?: string,
    className?: string,
    // Un solo control; recibe id, aria-invalid y aria-describedby
    children: ReactElement<{ id?: string, 'aria-invalid'?: boolean, 'aria-describedby'?: string }>,
}

// Campo de formulario: etiqueta, control, ayuda y error enlazados para lectores de pantalla
export const Campo = ({ id, label, opcional = false, ayuda, error, className, children }: Props) => {
    const idMensaje = `${id}-mensaje`;
    const mensaje = error ?? ayuda;
    return (
        <div className={cn('space-y-1.5', className)}>
            <Label htmlFor={id}>
                {label}
                {opcional && <span className="font-normal text-muted-foreground">(opcional)</span>}
            </Label>
            {isValidElement(children) && cloneElement(children, {
                id,
                'aria-invalid': !!error,
                'aria-describedby': mensaje ? idMensaje : undefined,
            })}
            {mensaje && (
                <p id={idMensaje} role={error ? 'alert' : undefined} className={cn('text-sm', error ? 'text-danger' : 'text-muted-foreground')}>
                    {mensaje}
                </p>
            )}
        </div>
    );
}
