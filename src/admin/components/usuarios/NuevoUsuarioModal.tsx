import { useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RolSelector } from './RolSelector';
import type { Rol } from '@/auth/interface/user.interface';
import type { UsuarioNuevo } from '@/interfaces/usuario';

interface Props {
    open: boolean,
    onOpenChange: (open: boolean) => void,
    // Devuelve un mensaje de error para mostrar, o null si se creó
    onCrear: (usuario: UsuarioNuevo) => Promise<string | null>,
}

export function NuevoUsuarioModal({ open, onOpenChange, onCrear }: Props) {
    const [rol, setRol] = useState<Rol>('usuario');
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);

    const cerrar = (abierto: boolean) => {
        if (!abierto) { setError(''); setRol('usuario'); }
        onOpenChange(abierto);
    }

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        const usuario: UsuarioNuevo = {
            displayName: String(form.get('displayName') ?? '').trim(),
            email: String(form.get('email') ?? '').trim(),
            password: String(form.get('password') ?? ''),
            role: rol,
        };
        if (usuario.password.length < 8) {
            setError('La contraseña debe tener al menos 8 caracteres.');
            return;
        }
        setGuardando(true);
        const fallo = await onCrear(usuario);
        setGuardando(false);
        if (fallo) { setError(fallo); return; }
        cerrar(false);
    }

    return (
        <Dialog open={open} onOpenChange={cerrar}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Nuevo usuario</DialogTitle>
                    <DialogDescription>
                        Comparte el correo y la contraseña con la persona. Podrá entrar al portal y a la app.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label htmlFor="usuario-nombre">Nombre</Label>
                        <Input id="usuario-nombre" name="displayName" required maxLength={80} autoComplete="off" autoFocus />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="usuario-correo">Correo</Label>
                        <Input id="usuario-correo" name="email" type="email" required autoComplete="off" />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="usuario-contrasena">Contraseña inicial</Label>
                        <Input id="usuario-contrasena" name="password" type="text" required minLength={8} autoComplete="new-password" />
                        <p className="text-sm text-muted-foreground">Al menos 8 caracteres.</p>
                    </div>
                    <div className="space-y-1.5">
                        <Label>Rol</Label>
                        <RolSelector value={rol} onChange={setRol} />
                    </div>

                    {error && <p role="alert" className="text-sm text-danger">{error}</p>}

                    <DialogFooter className="gap-2">
                        <Button type="button" variant="outline" onClick={() => cerrar(false)}>Cancelar</Button>
                        <Button type="submit" disabled={guardando}>
                            {guardando ? <><Loader2 className="animate-spin" />Creando…</> : 'Crear usuario'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
