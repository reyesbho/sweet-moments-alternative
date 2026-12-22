import { useQuery } from "@tanstack/react-query"
import { getProductosAction } from "../actions/get-productos"
import { normalizar } from "@/lib/texto"

interface Options {
  category?: string,
  name?: string,
  // Solo los que se pueden vender: los apagados en el catálogo se omiten
  soloDisponibles?: boolean
}
export const useProductos = ({ category, name, soloDisponibles = false }: Options) => {
  const queryProductos = useQuery({
    queryKey: ['productos'],
    queryFn: getProductosAction,
    staleTime: 1000 * 60 * 5,
    retry: false,
    select: (productos) => {
      let filtered = [...productos];

      if (soloDisponibles) {
        filtered = filtered.filter((p) => p.estatus !== false);
      }

      if (category) {
        filtered = filtered.filter(
          (p) => p.category === category
        );
      }

      if (name) {
        const search = normalizar(name);
        filtered = filtered.filter(
          (p) => normalizar(p.name).includes(search)
        );
      }

      return filtered;
    }
  })
  return { ...queryProductos }
}
