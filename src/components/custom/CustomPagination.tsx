import { Loader2 } from "lucide-react"
import { Button } from "../ui/button"

interface Props {
    fetchNextPage: () => void,
    hasNextPage: boolean,
    isFetchingNextPage?: boolean,
    totalItems: number,
    totalLoaded: number
}

export const CustomPagination = ({ fetchNextPage, hasNextPage, isFetchingNextPage = false, totalItems = 0, totalLoaded = 0 }: Props) => {
    if (totalItems === 0) return null;

    return (
        <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
            <p className="text-sm text-muted-foreground">
                Mostrando <span className="figure text-foreground">{totalLoaded}</span> de <span className="figure text-foreground">{totalItems}</span> pedidos
            </p>
            {hasNextPage && (
                <Button variant="outline" onClick={fetchNextPage} disabled={isFetchingNextPage} className="bg-card">
                    {isFetchingNextPage && <Loader2 className="animate-spin" />}
                    Cargar más pedidos
                </Button>
            )}
        </div>
    )
}
