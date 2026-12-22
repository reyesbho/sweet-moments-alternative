import { RouterProvider } from "react-router"
import { appRouter } from "./app.router"
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useAuthStore } from "./auth/store/auth.store";
import type { PropsWithChildren } from "react";
import { Avisos } from './components/custom/Avisos'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient();

// Va fuera de SweetMomentsApp: adentro se creaba un componente nuevo en cada render y,
// al renovar la sesión cada 50 min, toda la app se remontaba y se perdían los formularios a medias
const CheckAuthProvider = ({ children }: PropsWithChildren) => {
  const checkAuthStatus = useAuthStore(s => s.checkAuthStatus);
  const { isLoading } = useQuery({
    queryKey: ['auth'],
    queryFn: checkAuthStatus,
    retry: false,
    // La cookie de la API dura 1 h: se renueva antes de que venza
    refetchInterval: 1000 * 60 * 50,
    refetchOnWindowFocus: false
  })

  if (isLoading) {
    return (
      <div className="flex min-h-svh items-center justify-center" role="status">
        <span className="font-cursive text-2xl text-cacao">Dulces Momentos</span>
        <span className="sr-only">Cargando</span>
      </div>
    )
  }

  return children;
}

export const SweetMomentsApp = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <Avisos />
      <CheckAuthProvider>
        <RouterProvider router={appRouter}></RouterProvider>
      </CheckAuthProvider>
      {/* Solo en desarrollo; arriba para no tapar las pestañas del teléfono */}
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="top-right" />
    </QueryClientProvider>
  )
}
