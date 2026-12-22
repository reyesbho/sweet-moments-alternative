import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createUsuarioAction, getUsuariosAction, updateUsuarioAction } from "../actions/usuarios";
import type { Usuario, UsuarioCambios, UsuarioNuevo } from "@/interfaces/usuario";

const queryKey = ['usuarios'];

export const useUsuarios = () => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey,
        queryFn: getUsuariosAction,
        staleTime: 1000 * 30,
        retry: false,
    });

    // Reemplaza la fila con lo que devuelve la API
    const reemplazar = (usuario: Usuario) =>
        queryClient.setQueryData<Usuario[]>(queryKey, (lista = []) => {
            const sinEl = lista.filter(u => u.uid !== usuario.uid);
            return [...sinEl, usuario].sort((a, b) => a.email.localeCompare(b.email));
        });

    const crear = useMutation({
        mutationFn: (usuario: UsuarioNuevo) => createUsuarioAction(usuario),
        onSuccess: reemplazar,
    });

    const actualizar = useMutation({
        mutationFn: ({ uid, cambios }: { uid: string, cambios: UsuarioCambios }) => updateUsuarioAction(uid, cambios),
        onSuccess: reemplazar,
    });

    return {
        usuarios: query.data ?? [],
        isLoading: query.isLoading,
        isError: query.isError,
        isFetching: query.isFetching,
        refetch: query.refetch,
        crear,
        actualizar,
    };
}
