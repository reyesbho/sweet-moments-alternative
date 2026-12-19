import { useState } from "react";
import {
    DndContext,
    DragOverlay,
    MouseSensor,
    TouchSensor,
    useDraggable,
    useDroppable,
    useSensor,
    useSensors,
    type DragEndEvent,
    type DragStartEvent,
} from "@dnd-kit/core";
import type { EtapaPedido, Pedido } from "@/interfaces/pedidos-response";
import { ETAPAS, etapaColor, etapaPedido } from "@/lib/estatus";
import { cn } from "@/lib/utils";
import { etapaDe } from "@/admin/hook/useComandas";
import { ComandaTicket } from "./ComandaTicket";

interface Props {
    comandas: Pedido[],
    ahora: number,
    onMover: (id: string, etapa: EtapaPedido) => void,
}

// Ticket que se puede tomar y soltar en otra columna
const TicketArrastrable = ({ pedido, ahora, onMover }: { pedido: Pedido, ahora: number, onMover: Props['onMover'] }) => {
    const { setNodeRef, listeners, isDragging } = useDraggable({ id: pedido.id });
    return (
        <ComandaTicket
            ref={setNodeRef}
            pedido={pedido}
            ahora={ahora}
            arrastrando={isDragging}
            onMover={(etapa) => onMover(pedido.id, etapa)}
            {...listeners}
        />
    );
}

const Columna = ({ etapa, comandas, children }: { etapa: EtapaPedido, comandas: number, children: React.ReactNode }) => {
    const { setNodeRef, isOver } = useDroppable({ id: etapa });
    return (
        <section
            ref={setNodeRef}
            aria-label={`${etapaPedido[etapa].label}, ${comandas} ${comandas === 1 ? 'comanda' : 'comandas'}`}
            className={cn(
                'flex min-w-0 flex-col rounded-2xl border-2 bg-muted/50 transition-colors',
                isOver ? 'border-caramelo bg-caramelo/10' : 'border-transparent'
            )}
        >
            <header className="flex items-start gap-2 px-3 pt-3 pb-2">
                <span aria-hidden className={cn('mt-1.5 size-2.5 shrink-0 rounded-full', etapaColor[etapa].franja)} />
                <h2 className="min-w-0 flex-1 leading-tight font-semibold">{etapaPedido[etapa].label}</h2>
                <span className="figure rounded-full bg-card px-2 py-0.5 text-sm font-medium text-muted-foreground">{comandas}</span>
            </header>
            {/* Franja: las comandas llenan el ancho (dos por fila si caben). Columna: una debajo de otra */}
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] items-start gap-3 px-2 pb-2 @[46rem]:flex @[46rem]:min-h-32 @[46rem]:flex-1 @[46rem]:flex-col">
                {children}
                {comandas === 0 && (
                    <p className="col-span-full m-1 flex items-center justify-center rounded-xl border-2 border-dashed border-border px-4 py-3 text-center text-sm text-muted-foreground @[46rem]:flex-1 @[46rem]:py-4">
                        Arrastra una comanda aquí
                    </p>
                )}
            </div>
        </section>
    );
}

export const TableroComandas = ({ comandas, ahora, onMover }: Props) => {
    const [activo, setActivo] = useState<Pedido | null>(null);

    const sensors = useSensors(
        // Con mouse se arrastra al moverlo unos píxeles; así los clics siguen funcionando
        useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
        // Con el dedo hay que mantener presionado un momento; un deslizamiento normal hace scroll
        useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }),
    );

    const onDragStart = ({ active }: DragStartEvent) => {
        setActivo(comandas.find(p => p.id === active.id) ?? null);
    }

    const onDragEnd = ({ active, over }: DragEndEvent) => {
        setActivo(null);
        if (!over) return;
        const pedido = comandas.find(p => p.id === active.id);
        const destino = over.id as EtapaPedido;
        if (pedido && etapaDe(pedido) !== destino) onMover(pedido.id, destino);
    }

    return (
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActivo(null)}>
            {/* Angosto: cada etapa es una franja horizontal, una debajo de otra. Ancho: cuatro columnas */}
            <div className="@container">
                <div className="flex flex-col gap-3 @[46rem]:grid @[46rem]:grid-cols-4 @[46rem]:items-start">
                    {ETAPAS.map(etapa => {
                        const deEtapa = comandas.filter(p => etapaDe(p) === etapa);
                        return (
                            <Columna key={etapa} etapa={etapa} comandas={deEtapa.length}>
                                {deEtapa.map(pedido => (
                                    <TicketArrastrable key={pedido.id} pedido={pedido} ahora={ahora} onMover={onMover} />
                                ))}
                            </Columna>
                        );
                    })}
                </div>
            </div>

            <DragOverlay>
                {activo && <ComandaTicket pedido={activo} ahora={ahora} flotante />}
            </DragOverlay>
        </DndContext>
    );
}
