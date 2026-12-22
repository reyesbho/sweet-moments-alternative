import { AlertDialog } from "radix-ui";
import { buttonVariants } from "@/components/ui/button";

interface Props {
    abierto: boolean,
    titulo: string,
    descripcion: string,
    confirmar: string,
    cancelar?: string,
    destructivo?: boolean,
    onConfirmar: () => void,
    onCancelar: () => void,
}

// Confirmación para acciones con consecuencias; el foco empieza en la opción segura
export const ConfirmarDialogo = ({ abierto, titulo, descripcion, confirmar, cancelar = 'Cancelar', destructivo = false, onConfirmar, onCancelar }: Props) => (
    <AlertDialog.Root open={abierto} onOpenChange={(open) => !open && onCancelar()}>
        <AlertDialog.Portal>
            <AlertDialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <AlertDialog.Content className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-popover p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-xl sm:p-6">
                <AlertDialog.Title className="font-display text-lg leading-tight font-semibold">{titulo}</AlertDialog.Title>
                <AlertDialog.Description className="mt-2 text-muted-foreground">{descripcion}</AlertDialog.Description>
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <AlertDialog.Cancel className={buttonVariants({ variant: 'outline' })}>{cancelar}</AlertDialog.Cancel>
                    <AlertDialog.Action className={buttonVariants({ variant: destructivo ? 'destructive' : 'default' })} onClick={onConfirmar}>
                        {confirmar}
                    </AlertDialog.Action>
                </div>
            </AlertDialog.Content>
        </AlertDialog.Portal>
    </AlertDialog.Root>
);
