import { AbonosModal } from "@/admin/components/AbonosModal";
import { CustomProductoPedidoBagde } from "@/admin/components/CustomProductoPedidoBagde";
import { CustomProductSelector } from "@/admin/components/CustomProductSelector";
import { ProductConfigModal } from "@/admin/components/ProductConfigModal";
import { getTasksProductoPedidoInitialState, tasksProductosPedidosReducer } from "@/admin/hook/reducer/tasksProductosPedido";
import type { InputsFormPedido } from "@/admin/interface/interfaces";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Abono, Pedido, ProductoPedido } from "@/interfaces/pedidos-response";
import type { Producto } from "@/interfaces/producto";
import { formatCurrency } from "@/lib/format-currency";
import { addHourToDate, formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { CalendarIcon, Loader2, Plus, X } from "lucide-react";
import { useReducer, useState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate } from "react-router";
import { Timestamp } from "firebase/firestore";

interface Props {
    pedido: Pedido,
    isPending: boolean,
    onSubmit: (pedidoLike: Partial<Pedido>) => Promise<void>
}

const Seccion = ({ titulo, descripcion, children, className }: { titulo: string, descripcion?: string, children: ReactNode, className?: string }) => (
    <section className={cn('surface p-5', className)}>
        <h2 className="text-base font-semibold">{titulo}</h2>
        {descripcion && <p className="text-sm text-muted-foreground">{descripcion}</p>}
        <div className="mt-4">{children}</div>
    </section>
);

export const PedidoForm = ({ pedido, isPending, onSubmit }: Props) => {
    const [state, dispatch] = useReducer(tasksProductosPedidosReducer, getTasksProductoPedidoInitialState(pedido));
    const [selectedDate, setSeletedDate] = useState(formatDateFromTimestamp(pedido.fechaEntrega));
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAbonosModalOpen, setIsAbonosModalOpen] = useState(false);
    const [abonos, setAbonos] = useState<Abono[]>(pedido.abonos ?? []);
    const navigate = useNavigate();

    const { register, handleSubmit, formState: { errors }, control } = useForm<InputsFormPedido>({
        defaultValues: {
            ...pedido,
            selectedHour: getHourFromDate(selectedDate),
            estatus: pedido.estatus ?? 'TODO',
            estatusPago: pedido.estatusPago ?? 'PENDIENTE'
        }
    });

    const totalAbonado = abonos.reduce((acc, a) => acc + a.monto, 0);

    const handleCalendar = (date: Date) => {
        setSeletedDate(date);
        setIsCalendarOpen(false);
    }

    const handleSelectProduct = (product: Producto) => {
        setSelectedProduct(product);
        setIsModalOpen(true);
    };

    const handleConfirmProduct = (productoPedido: ProductoPedido) => {
        dispatch({ type: 'ADD_PRODUCTO', payload: productoPedido })
    }

    const handleSubmitLocal = (pedidoLike: InputsFormPedido) => {
        const { selectedHour, ...pedidoData } = pedidoLike;
        const newFechaHoraEntrega = addHourToDate(selectedDate, selectedHour);
        const newPedido: Partial<Pedido> = {
            ...pedidoData,
            productos: state.productos,
            fechaEntrega: Timestamp.fromDate(newFechaHoraEntrega),
            total: state.total,
            abonos
        };
        onSubmit(newPedido);
    }

    return (
        <>
            <form onSubmit={handleSubmit(handleSubmitLocal)} className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(20rem,1fr)]">
                {/* Columna principal: quién, cuándo y qué */}
                <div className="space-y-5">
                    <Seccion titulo="Cliente y entrega">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <div className="space-y-1.5 md:col-span-2">
                                <Label htmlFor="customerName">Nombre del cliente</Label>
                                <Input
                                    id="customerName"
                                    {...register('cliente', { required: true })}
                                    aria-invalid={!!errors.cliente}
                                    placeholder="Ej. Ana Martínez"
                                    autoComplete="off"
                                />
                                {errors.cliente && <p className="text-sm text-danger">Escribe el nombre del cliente.</p>}
                            </div>
                            <div className="space-y-1.5 md:col-span-2">
                                <Label htmlFor="deliveryAddress">Lugar de entrega <span className="font-normal text-muted-foreground">(opcional)</span></Label>
                                <Input
                                    id="deliveryAddress"
                                    {...register('lugarEntrega')}
                                    placeholder="Calle, número y colonia, o «recoge en tienda»"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="deliveryDate">Fecha de entrega</Label>
                                <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                    <PopoverTrigger asChild>
                                        <Button
                                            id="deliveryDate"
                                            type="button"
                                            variant="outline"
                                            className="w-full justify-start bg-card font-normal"
                                        >
                                            <CalendarIcon className="text-muted-foreground" />
                                            <span className="first-letter:uppercase">{format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}</span>
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent className="w-auto p-0" align="start">
                                        <Calendar
                                            mode="single"
                                            selected={selectedDate}
                                            onSelect={handleCalendar}
                                            defaultMonth={selectedDate}
                                            locale={es}
                                            required
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="deliveryTime">Hora de entrega</Label>
                                <Input
                                    id="deliveryTime"
                                    type="time"
                                    {...register('selectedHour')}
                                    required
                                />
                            </div>
                        </div>
                    </Seccion>

                    <Seccion titulo="Agregar productos" descripcion="Elige un producto para escoger tamaño y cantidad.">
                        <CustomProductSelector handleSelecProduct={handleSelectProduct} />
                    </Seccion>

                    <Seccion titulo="Notas del pedido">
                        <Label htmlFor="notes" className="sr-only">Notas del pedido</Label>
                        <Textarea
                            id="notes"
                            {...register('detalles')}
                            placeholder="Mensaje del pastel, alergias, detalles del evento…"
                            rows={3}
                        />
                    </Seccion>
                </div>

                {/* Columna lateral: el ticket del pedido */}
                <aside className="space-y-5 lg:sticky lg:top-20">
                    <section className="surface">
                        <h2 className="border-b border-border px-5 py-4 text-base font-semibold">Resumen</h2>
                        {state.productos.length > 0 ? (
                            <ul className="divide-y divide-border">
                                {state.productos.map((item) => (
                                    <li key={item.id}>
                                        <CustomProductoPedidoBagde
                                            productoPedido={item}
                                            onRemove={() => dispatch({ type: 'REMOVE_PRODUCTO', payload: item.id })}
                                            onIncreaseQuantity={() => dispatch({ type: 'INCREASE_QUANTITY', payload: item.id })}
                                            onDecreaseQuantity={() => dispatch({ type: 'DECREASE_QUEANTITY', payload: item.id })}
                                            mode="edit"
                                        />
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="px-5 py-6 text-sm text-muted-foreground">
                                Todavía no hay productos. Agrégalos desde el catálogo.
                            </p>
                        )}
                        <div className="flex items-baseline justify-between border-t border-border bg-muted/40 px-5 py-4">
                            <span className="font-semibold">Total</span>
                            <span className="figure text-2xl font-semibold">{formatCurrency(state.total)}</span>
                        </div>
                    </section>

                    <Seccion titulo="Estado y pago">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1 xl:col-span-2">
                                <Label htmlFor="estatus">Estado del pedido</Label>
                                <Controller
                                    name="estatus"
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger id="estatus" className="w-full">
                                                <SelectValue placeholder="Elige un estado" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="TODO">Por hacer</SelectItem>
                                                <SelectItem value="DONE">Entregado</SelectItem>
                                                <SelectItem value="CANCELED">Cancelado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="estatusPago">Pago</Label>
                                <Controller
                                    name="estatusPago"
                                    control={control}
                                    rules={{ required: true }}
                                    render={({ field }) => (
                                        <Select value={field.value} onValueChange={field.onChange}>
                                            <SelectTrigger id="estatusPago" className="w-full">
                                                <SelectValue placeholder="Elige un estado" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                                                <SelectItem value="ABONADO">Abonado</SelectItem>
                                                <SelectItem value="PAGADO">Pagado</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="tipoPago">Forma de pago</Label>
                                <Controller
                                    name="tipoPago"
                                    control={control}
                                    render={({ field }) => (
                                        <Select value={field.value ?? ''} onValueChange={field.onChange}>
                                            <SelectTrigger id="tipoPago" className="w-full">
                                                <SelectValue placeholder="Elige una" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="EFECTIVO">Efectivo</SelectItem>
                                                <SelectItem value="TRANSFERENCIA">Transferencia</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>

                        <div className="mt-5 border-t border-border pt-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-medium">Abonos</h3>
                                <Button type="button" variant="outline" size="sm" onClick={() => setIsAbonosModalOpen(true)}>
                                    <Plus />
                                    Registrar abono
                                </Button>
                            </div>
                            {abonos.length > 0 && (
                                <ul className="mt-2 text-sm">
                                    {abonos.map((abono, index) => (
                                        <li key={index} className="flex items-center justify-between py-1">
                                            <span className="text-muted-foreground">
                                                {format(new Date(abono.fecha.seconds * 1000), "d 'de' MMMM", { locale: es })}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <span className="figure">{formatCurrency(abono.monto)}</span>
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    className="size-7 text-muted-foreground hover:text-danger"
                                                    aria-label={`Quitar abono de ${formatCurrency(abono.monto)}`}
                                                    onClick={() => setAbonos(prev => prev.filter((_, i) => i !== index))}
                                                >
                                                    <X />
                                                </Button>
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <dl className="mt-2 space-y-1 text-sm">
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">Abonado</dt>
                                    <dd className="figure text-ok">{formatCurrency(totalAbonado)}</dd>
                                </div>
                                <div className="flex justify-between">
                                    <dt className="text-muted-foreground">Por cobrar</dt>
                                    <dd className="figure font-medium">{formatCurrency(Math.max(state.total - totalAbonado, 0))}</dd>
                                </div>
                            </dl>
                        </div>
                    </Seccion>

                    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                        <Button type="button" variant="outline" size="lg" className="bg-card" onClick={() => navigate(-1)}>
                            Cancelar
                        </Button>
                        <Button type="submit" size="lg" disabled={isPending}>
                            {isPending && <Loader2 className="animate-spin" />}
                            {isPending ? 'Guardando…' : 'Guardar pedido'}
                        </Button>
                    </div>
                </aside>
            </form>
            {
                selectedProduct &&
                <ProductConfigModal
                    productoPedido={{ producto: selectedProduct }}
                    open={isModalOpen}
                    onClose={() => {
                        setIsModalOpen(false);
                        setSelectedProduct(null);
                    }}
                    onConfirm={handleConfirmProduct}
                />
            }
            <AbonosModal
                open={isAbonosModalOpen}
                onClose={() => setIsAbonosModalOpen(false)}
                onAgregar={(nuevoAbono) => setAbonos(prev => [...prev, nuevoAbono])}
            />
        </>
    )
}
