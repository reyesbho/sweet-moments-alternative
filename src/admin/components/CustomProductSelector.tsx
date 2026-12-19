import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { useState } from "react";
import { CustomProductCard } from "./CustomProductCard";
import { useProductos } from "../hook/useProductos";
import type { Producto } from "@/interfaces/producto";
import { useCategories } from "../hook/useCategories";
import { cn } from "@/lib/utils";
import { categoriaLabel } from "@/lib/categoria";

interface Props {
    handleSelecProduct: (produc: Producto) => void
}

export const CustomProductSelector = ({ handleSelecProduct }: Props) => {
    const [selectedCategory, setSelectedCategory] = useState<string | undefined>();
    const [searchTerm, setSearchTerm] = useState<string | undefined>();
    const { data: categories } = useCategories();
    const { data: productos, isLoading } = useProductos({ category: selectedCategory, name: searchTerm });

    const chip = (activo: boolean) => cn(
        'rounded-full border px-3 py-1 text-sm transition-colors',
        activo ? 'border-cacao bg-cacao text-white' : 'border-border bg-card text-muted-foreground hover:border-caramelo/50 hover:text-foreground'
    );

    return (
        <div className="space-y-3">
            <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                    type="search"
                    aria-label="Buscar productos"
                    placeholder="Buscar producto"
                    onChange={(e) => setSearchTerm(e.target.value || undefined)}
                    className="pl-9"
                />
            </div>

            <div role="group" aria-label="Filtrar por categoría" className="flex flex-wrap gap-1.5">
                <button type="button" aria-pressed={!selectedCategory} className={chip(!selectedCategory)} onClick={() => setSelectedCategory(undefined)}>
                    Todas
                </button>
                {categories?.map((category) => (
                    <button
                        key={category.descripcion}
                        type="button"
                        aria-pressed={selectedCategory === category.descripcion}
                        className={chip(selectedCategory === category.descripcion)}
                        onClick={() => setSelectedCategory(category.descripcion)}
                    >
                        {categoriaLabel(category.descripcion)}
                    </button>
                ))}
            </div>

            {!isLoading && productos?.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">Ningún producto coincide con la búsqueda.</p>
            ) : (
                <div className="grid max-h-[26rem] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                    {productos?.map((product) => (
                        <CustomProductCard onSelect={handleSelecProduct} key={product.id} producto={product} />
                    ))}
                </div>
            )}
        </div>
    )
}
