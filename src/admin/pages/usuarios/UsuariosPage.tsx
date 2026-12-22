import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { es } from "date-fns/locale";
import { KeyRound, MoreHorizontal, Power, ShieldCheck, UserPlus, UserRound } from "lucide-react";
import { toast } from "sonner";
import { EstadoError } from "@/components/custom/Aviso";
import { ConfirmarDialogo } from "@/components/custom/ConfirmarDialogo";
import { Encabezado } from "@/components/custom/Encabezado";
import { NuevoUsuarioModal } from "@/admin/components/usuarios/NuevoUsuarioModal";
import { ContrasenaModal } from "@/admin/components/usuarios/ContrasenaModal";
import { useUsuarios } from "@/admin/hook/useUsuarios";
import { mensajeDeError } from "@/admin/actions/usuarios";
import { useAuthStore } from "@/auth/store/auth.store";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Rol } from "@/auth/interface/user.interface";
import type { Usuario, UsuarioCambios } from "@/interfaces/usuario";
import { ROLES_INFO } from "@/lib/roles";
import { cn } from "@/lib/utils";

const ultimoAcceso = (u: Usuario) =>
    u.lastSignInAt ? `Entró ${formatDistanceToNow(new Date(u.lastSignInAt), { locale: es, addSuffix: true })}` : 'Nunca ha entrado';

// Estado de la cuenta en una sola etiqueta: lo que el admin necesita saber de un vistazo
const Estado = ({ usuario }: { usuario: Usuario }) => {
    const [texto, clases] = usuario.disabled
        ? ['Desactivado', 'bg-neutral-bg text-neutral border-neutral-border']
        : usuario.role === null
            ? ['Sin acceso', 'bg-warn-bg text-warn border-warn-border']
            : [ROLES_INFO[usuario.role].label, usuario.role === 'admin' ? 'bg-cacao text-white border-cacao' : 'bg-ok-bg text-ok border-ok-border'];
    return <span className={cn('inline-flex h-6 items-center rounded-full border px-2.5 text-sm font-medium whitespace-nowrap', clases)}>{texto}</span>;
}

const UsuariosPage = () => {
    const { usuarios, isLoading, isError, isFetching, refetch, crear, actualizar } = useUsuarios();
    const miCorreo = useAuthStore(s => s.user?.email);
    const [nuevoAbierto, setNuevoAbierto] = useState(false);
    const [desactivar, setDesactivar] = useState<Usuario | null>(null);
    const [cambiarContrasena, setCambiarContrasena] = useState<Usuario | null>(null);

    const cambiar = (usuario: Usuario, cambios: UsuarioCambios, exito: string) =>
        actualizar.mutate({ uid: usuario.uid, cambios }, {
            onSuccess: () => toast.success(exito),
            onError: (error) => toast.error(mensajeDeError(error, 'No se guardó el cambio. Inténtalo de nuevo.')),
        });

    const asignarRol = (usuario: Usuario, role: Rol) =>
        cambiar(usuario, { role }, usuario.role === null
            ? `${usuario.displayName || usuario.email} ya puede entrar como ${ROLES_INFO[role].label.toLowerCase()}.`
            : `${usuario.displayName || usuario.email} ahora es ${ROLES_INFO[role].label.toLowerCase()}. Tendrá que volver a entrar.`);

    const nombre = (u: Usuario) => u.displayName || u.email;

    const cambiarActivo = (usuario: Usuario) => cambiar(
        usuario,
        { disabled: !usuario.disabled },
        usuario.disabled
            ? `${nombre(usuario)} puede volver a entrar.`
            : `${nombre(usuario)} ya no puede entrar. Se cerraron sus sesiones.`
    );

    return (
        <>
            <Encabezado
                titulo="Usuarios"
                detalle="Quién puede entrar al portal y a la app."
                acciones={
                    <Button size="lg" className="max-sm:flex-1" onClick={() => setNuevoAbierto(true)}>
                        <UserPlus />
                        Nuevo usuario
                    </Button>
                }
            />

            {isError ? (
                <div className="surface"><EstadoError que="la lista de usuarios" onReintentar={refetch} reintentando={isFetching} /></div>
            ) : isLoading ? (
                <div className="surface divide-y divide-border">
                    {Array.from({ length: 3 }, (_, i) => <div key={i} className="p-4"><Skeleton className="h-10 w-full" /></div>)}
                </div>
            ) : (
                <ul className="surface divide-y divide-border">
                    {usuarios.map(usuario => {
                        const soyYo = usuario.email === miCorreo;
                        return (
                            <li key={usuario.uid} className={cn('flex items-center gap-3 px-4 py-3 sm:px-5', usuario.disabled && 'text-muted-foreground')}>
                                <span aria-hidden className="hidden size-10 shrink-0 items-center justify-center rounded-full bg-accent text-caramelo sm:flex">
                                    {usuario.role === 'admin' ? <ShieldCheck className="size-5" /> : <UserRound className="size-5" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-semibold text-foreground">
                                        {nombre(usuario)}
                                        {soyYo && <span className="ml-2 text-sm font-normal text-muted-foreground">(tú)</span>}
                                    </p>
                                    {usuario.displayName && <p className="truncate text-sm text-muted-foreground">{usuario.email}</p>}
                                    <p className="truncate text-sm text-muted-foreground">{ultimoAcceso(usuario)}</p>
                                </div>
                                <Estado usuario={usuario} />

                                {/* El admin no puede quitarse el acceso a sí mismo */}
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" aria-label={`Acciones para ${nombre(usuario)}`}>
                                            <MoreHorizontal />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-60">
                                        <DropdownMenuLabel className="truncate">{nombre(usuario)}</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        {!soyYo && (Object.keys(ROLES_INFO) as Rol[])
                                            .filter(rol => rol !== usuario.role)
                                            .map(rol => (
                                                <DropdownMenuItem key={rol} onSelect={() => asignarRol(usuario, rol)}>
                                                    {rol === 'admin' ? <ShieldCheck /> : <UserRound />}
                                                    {usuario.role === null ? `Dar acceso como ${ROLES_INFO[rol].label.toLowerCase()}` : `Cambiar a ${ROLES_INFO[rol].label.toLowerCase()}`}
                                                </DropdownMenuItem>
                                            ))}
                                        <DropdownMenuItem onSelect={() => setCambiarContrasena(usuario)}>
                                            <KeyRound />
                                            Restablecer contraseña
                                        </DropdownMenuItem>
                                        {!soyYo && (
                                            <>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    variant={usuario.disabled ? 'default' : 'destructive'}
                                                    onSelect={() => usuario.disabled ? cambiarActivo(usuario) : setDesactivar(usuario)}
                                                >
                                                    <Power />
                                                    {usuario.disabled ? 'Reactivar' : 'Desactivar'}
                                                </DropdownMenuItem>
                                            </>
                                        )}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </li>
                        );
                    })}
                </ul>
            )}

            <ConfirmarDialogo
                abierto={!!desactivar}
                titulo={`¿Desactivar a ${desactivar ? nombre(desactivar) : ''}?`}
                descripcion="Se cierran sus sesiones y ya no podrá entrar al portal ni a la app. Puedes reactivar la cuenta cuando quieras."
                confirmar="Desactivar"
                destructivo
                onConfirmar={() => { if (desactivar) cambiarActivo(desactivar); setDesactivar(null); }}
                onCancelar={() => setDesactivar(null)}
            />

            <NuevoUsuarioModal
                open={nuevoAbierto}
                onOpenChange={setNuevoAbierto}
                onCrear={async (usuario) => {
                    try {
                        await crear.mutateAsync(usuario);
                        toast.success(`Usuario creado. Comparte el correo y la contraseña con ${usuario.displayName}.`);
                        return null;
                    } catch (error) {
                        return mensajeDeError(error, 'No se pudo crear el usuario. Inténtalo de nuevo.');
                    }
                }}
            />

            <ContrasenaModal
                usuario={cambiarContrasena}
                onClose={() => setCambiarContrasena(null)}
                onGuardar={async (usuario, password) => {
                    try {
                        await actualizar.mutateAsync({ uid: usuario.uid, cambios: { password } });
                        toast.success(`Contraseña cambiada. Compártela con ${nombre(usuario)}.`);
                        return null;
                    } catch (error) {
                        return mensajeDeError(error, 'No se cambió la contraseña. Inténtalo de nuevo.');
                    }
                }}
            />
        </>
    );
}

export default UsuariosPage;
