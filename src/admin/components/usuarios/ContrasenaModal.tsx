import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Usuario } from '@/interfaces/usuario';

interface Props {
    usuario: Usuario | null,
    onClose: () => void,
    // Devuelve un mensaje de error para mostrar, o null si se guardó
    onGuardar: (usuario: Usuario, password: string) => Promise<string | null>,
}

export function ContrasenaModal({ usuario, onClose, onGuardar }: Props) {
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);

    const cerrar = () => { setError(''); onClose(); }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!usuario) return;
        const password = String(new FormData(e.currentTarget).get('password') ?? '');
        if (password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }
        setGuardando(true);
        const fallo = await onGuardar(usuario, password);
        setGuardando(false);
        if (fallo) { setError(fallo); return; }
        cerrar();
    }

    return (
        <Dialog open={!!usuario} onOpenChange={(abierto) => !abierto && cerrar()}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Restablecer contraseña</DialogTitle>
                    <DialogDescription>
                        {usuario?.displayName || usuario?.email} tendrá que entrar de nuevo con la contraseña nueva en todos sus dispositivos.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="contrasena-nueva">Contraseña nueva</Label>
                        <Input id="contrasena-nueva" name="password" type="text" required minLength={8} autoComplete="new-password" autoFocus />
                        <p className="text-sm text-muted-foreground">Al menos 8 caracteres.</p>
                    </div>
                    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={cerrar}>Cancelar</Button>
                        <Button type="submit" disabled={guardando}>
                            {guardando ? <><Loader2 className="animate-spin" />Guardando…</> : 'Guardar contraseña'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
