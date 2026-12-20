import { RouterProvider } from "react-router"
import { appRouter } from "./app.router"
import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { useAuthStore } from "./auth/store/auth.store";
import type { PropsWithChildren } from "react";
import { Toaster } from 'sonner'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

const queryClient = new QueryClient();

export const SweetMomentsApp = () => {
   const {checkAuthStatus} = useAuthStore();

  const CheckAuthProvider = ({children}: PropsWithChildren) => {
    const {isLoading} = useQuery({
      queryKey: ['auth'],
      queryFn: checkAuthStatus,
      retry: false,
      // La cookie de la API dura 1 h: se renueva antes de que venza
      refetchInterval: 1000 * 60 * 50,
      refetchOnWindowFocus: false
    })

    if(isLoading){
      return (
        <div className="flex min-h-svh items-center justify-center" role="status">
          <span className="font-cursive text-2xl text-cacao/70">Dulces Momentos</span>
          <span className="sr-only">Cargando</span>
        </div>
      )
    }

    return children;
  }
  return (
    <QueryClientProvider client={queryClient}>
      <Toaster position="top-right" />
      <CheckAuthProvider>
        <RouterProvider router={appRouter}></RouterProvider>
      </CheckAuthProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  )
}
