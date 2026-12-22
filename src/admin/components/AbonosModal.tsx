import { useState, type FormEvent } from "react";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";
import { Campo } from "@/components/custom/Campo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import type { Abono } from "@/interfaces/pedidos-response";
import { formatCurrency } from "@/lib/format-currency";

interface Props {
    open: boolean;
    // Lo que falta cobrar: se ofrece como monto de un toque
    restante: number;
    onClose: () => void;
    onAgregar: (abono: Abono) => void;
}

// Fecha local: con toISOString, por la tarde en México ya salía el día siguiente
const hoy = () => format(new Date(), 'yyyy-MM-dd');

export const AbonosModal = ({ open, restante, onClose, onAgregar }: Props) => {
    const [monto, setMonto] = useState('');
    const [fecha, setFecha] = useState(hoy);
    const [error, setError] = useState<string>();

    const cerrar = () => {
        setMonto('');
        setFecha(hoy());
        setError(undefined);
        onClose();
    }

    const handleAgregar = (e: FormEvent) => {
        e.preventDefault();
        // El modal vive dentro de la pantalla del pedido: no debe enviar su formulario
        e.stopPropagation();
        const montoNum = parseFloat(monto);
        if (!montoNum || montoNum <= 0) {
            setError('Escribe un monto mayor a 0.');
            return;
        }
        onAgregar({
            monto: montoNum,
            fecha: Timestamp.fromDate(new Date(fecha + 'T12:00:00')),
        });
        cerrar();
    };

    return (
        <Dialog open={open} onOpenChange={(abierto) => !abierto && cerrar()}>
            <DialogContent className="sm:max-w-sm">
                <DialogHeader>
                    <DialogTitle>Registrar abono</DialogTitle>
                    <DialogDescription>{restante > 0 ? `Faltan ${formatCurrency(restante)} por cobrar.` : 'El pedido ya está cubierto.'}</DialogDescription>
                </DialogHeader>

                <form onSubmit={handleAgregar} noValidate className="space-y-4">
                    <Campo id="monto" label="Monto (MXN)" error={error}>
                        <Input
                            type="number"
                            inputMode="decimal"
                            min="0"
                            step="0.01"
                            value={monto}
                            onChange={(e) => { setMonto(e.target.value); setError(undefined); }}
                            autoFocus
                        />
                    </Campo>
                    {restante > 0 && (
                        <Button type="button" variant="outline" size="sm" onClick={() => { setMonto(String(restante)); setError(undefined); }}>
                            Todo lo que falta, {formatCurrency(restante)}
                        </Button>
                    )}
                    <Campo id="fecha" label="Fecha del abono">
                        <Input type="date" value={fecha} required onChange={(e) => setFecha(e.target.value || hoy())} />
                    </Campo>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={cerrar}>Cancelar</Button>
                        <Button type="submit">Registrar abono</Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
