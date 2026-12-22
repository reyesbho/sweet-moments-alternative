import { useReducer, useRef, useState } from "react";
import { format, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { Timestamp } from "firebase/firestore";
import { CalendarIcon, Plus, X } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useNavigate } from "react-router";
import { AbonosModal } from "@/admin/components/AbonosModal";
import { CustomProductoPedidoBagde } from "@/admin/components/CustomProductoPedidoBagde";
import { CustomProductSelector } from "@/admin/components/CustomProductSelector";
import { ProductConfigModal } from "@/admin/components/ProductConfigModal";
import { getTasksProductoPedidoInitialState, tasksProductosPedidosReducer } from "@/admin/hook/reducer/tasksProductosPedido";
import type { InputsFormPedido } from "@/admin/interface/interfaces";
import { BarraGuardar } from "@/components/custom/BarraGuardar";
import { Campo } from "@/components/custom/Campo";
import { Panel } from "@/components/custom/Panel";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAvisoCambios } from "@/hooks/use-aviso-cambios";
import type { Abono, Pedido } from "@/interfaces/pedidos-response";
import type { Producto } from "@/interfaces/producto";
import { formatCurrency } from "@/lib/format-currency";
import { addHourToDate, formatDateFromTimestamp, getHourFromDate } from "@/lib/format-date";
import { sumaAbonos } from "@/lib/pedido";

interface Props {
    pedido: Pedido,
    isPending: boolean,
    // Devuelve true si se guardó
    onSubmit: (pedidoLike: Partial<Pedido>) => Promise<boolean>
}

export const PedidoForm = ({ pedido, isPending, onSubmit }: Props) => {
    const esNuevo = pedido.id === 'new';
    const [state, dispatch] = useReducer(tasksProductosPedidosReducer, getTasksProductoPedidoInitialState(pedido));
    const [fechaInicial] = useState(() => formatDateFromTimestamp(pedido.fechaEntrega));
    const [selectedDate, setSeletedDate] = useState(fechaInicial);
    const [isCalendarOpen, setIsCalendarOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
    const [isAbonosModalOpen, setIsAbonosModalOpen] = useState(false);
    const [abonosIniciales] = useState<Abono[]>(pedido.abonos ?? []);
    const [abonos, setAbonos] = useState<Abono[]>(abonosIniciales);
    const [faltanProductos, setFaltanProductos] = useState(false);
    const seccionProductos = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    const { register, handleSubmit, setValue, formState: { errors, isDirty }, control } = useForm<InputsFormPedido>({
        defaultValues: {
            ...pedido,
            // En un pedido nuevo la hora se pide: antes se guardaba la hora en que se abrió la pantalla
            selectedHour: esNuevo ? '' : getHourFromDate(fechaInicial),
            estatus: pedido.estatus ?? 'TODO',
            estatusPago: pedido.estatusPago ?? 'PENDIENTE'
        }
    });

    const hayCambios = isDirty || state.productos !== pedido.productos || abonos !== abonosIniciales || selectedDate !== fechaInicial;
    const { aviso, permitirSalida } = useAvisoCambios(hayCambios);

    const totalAbonado = sumaAbonos(abonos);
    const restante = Math.max(state.total - totalAbonado, 0);
    const pagoElegido = useWatch({ control, name: 'estatusPago' });
    // El pago no se cambia solo; si no cuadra con los abonos, se ofrece corregirlo
    const pagoSugerido = !esNuevo && totalAbonado > 0 && pagoElegido !== 'PAGADO'
        ? (restante === 0 ? 'PAGADO' : pagoElegido === 'PENDIENTE' ? 'ABONADO' : null)
        : null;
    const piezas = state.productos.reduce((n, p) => n + p.cantidad, 0);
    const fechaPasada = esNuevo && selectedDate < startOfDay(new Date());

    const revisarProductos = () => {
        const faltan = state.productos.length === 0;
        setFaltanProductos(faltan);
        return !faltan;
    }

    const handleSubmitLocal = async (pedidoLike: InputsFormPedido) => {
        if (!revisarProductos()) {
            seccionProductos.current?.scrollIntoView({ block: 'start' });
            return;
        }
        const { selectedHour, ...pedidoData } = pedidoLike;
        const newFechaHoraEntrega = addHourToDate(selectedDate, selectedHour);
        const newPedido: Partial<Pedido> = {
            ...pedidoData,
            cliente: pedidoData.cliente.trim(),
            productos: state.productos,
            fechaEntrega: Timestamp.fromDate(newFechaHoraEntrega),
            total: state.total,
            abonos
        };
        permitirSalida(true);
        const guardado = await onSubmit(newPedido);
        if (!guardado) permitirSalida(false);
    }

    return (
        <>
            <form onSubmit={(e) => handleSubmit(handleSubmitLocal, revisarProductos)(e)} noValidate>
                <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(19rem,1fr)]">
                    {/* Columna principal: quién, cuándo y qué */}
                    <div className="space-y-5">
                        <Panel titulo="Cliente y entrega">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <Campo id="customerName" label="Nombre del cliente" error={errors.cliente?.message} className="sm:col-span-2">
                                    <Input
                                        {...register('cliente', {
                                            // La API pide 5 caracteres como mínimo
                                            validate: (v) => !v.trim() ? 'Escribe el nombre del cliente.' : v.trim().length >= 5 || 'Usa al menos 5 letras; agrega el apellido, por ejemplo «Ana Ruiz».'
                                        })}
                                        placeholder="Nombre y apellido"
                                        autoComplete="off"
                                    />
                                </Campo>
                                <div className="space-y-1.5">
                                    <Label htmlFor="deliveryDate">Fecha de entrega</Label>
                                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                                        <PopoverTrigger asChild>
                                            <Button id="deliveryDate" type="button" variant="outline" className="h-10 w-full justify-start border-input px-3 font-normal">
                                                <CalendarIcon className="text-muted-foreground" />
                                                <span className="truncate first-letter:uppercase">{format(selectedDate, "EEEE d 'de' MMMM", { locale: es })}</span>
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent className="w-auto p-0" align="start">
                                            <Calendar
                                                mode="single"
                                                selected={selectedDate}
                                                onSelect={(date: Date) => { setSeletedDate(date); setIsCalendarOpen(false); }}
                                                defaultMonth={selectedDate}
                                                locale={es}
                                                required
                                                className="[--cell-size:--spacing(10)]"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                    {fechaPasada && <p role="status" className="text-sm text-warn">Esta fecha ya pasó. Revísala antes de guardar.</p>}
                                </div>
                                <Campo id="deliveryTime" label="Hora de entrega" error={errors.selectedHour?.message}>
                                    <Input type="time" {...register('selectedHour', { required: 'Elige a qué hora se entrega.' })} />
                                </Campo>
                                <Campo id="deliveryAddress" label="Lugar de entrega" opcional className="sm:col-span-2">
                                    <Input {...register('lugarEntrega')} placeholder="Calle, número y colonia, o «recoge en tienda»" />
                                </Campo>
                                <Campo id="notes" label="Notas del pedido" opcional className="sm:col-span-2">
                                    <Textarea {...register('detalles')} placeholder="Alergias, detalles del evento, avisar al llegar…" rows={2} />
                                </Campo>
                            </div>
                        </Panel>

                        <div ref={seccionProductos} className="scroll-mt-4">
                            <Panel
                                titulo="Agregar productos"
                                detalle={faltanProductos && state.productos.length === 0 && <p role="alert" className="text-danger">Agrega al menos un producto para guardar el pedido.</p>}
                            >
                                <CustomProductSelector handleSelecProduct={setSelectedProduct} />
                            </Panel>
                        </div>
                    </div>

                    {/* Columna lateral: el ticket del pedido */}
                    <aside aria-label="Resumen del pedido" className="space-y-5">
                        <Panel titulo="En este pedido" alRas>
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
                                <p className="px-4 py-6 text-sm text-muted-foreground sm:px-5">Elige productos del catálogo y aparecerán aquí.</p>
                            )}
                            <div className="flex items-baseline justify-between border-t border-border px-4 py-4 sm:px-5">
                                <span className="font-semibold">Total</span>
                                <span className="figure-lg text-2xl">{formatCurrency(state.total)}</span>
                            </div>
                        </Panel>

                        <Panel titulo={esNuevo ? 'Pago' : 'Estado y pago'} detalle={esNuevo && 'Se registra por hacer y con pago pendiente. Eso se cambia después, en el pedido.'}>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                {!esNuevo && (
                                    <>
                                        <div className="space-y-1.5 sm:col-span-2">
                                            <Label htmlFor="estatus">Estado del pedido</Label>
                                            <Controller
                                                name="estatus"
                                                control={control}
                                                rules={{ required: true }}
                                                render={({ field }) => (
                                                    <Select value={field.value} onValueChange={field.onChange}>
                                                        <SelectTrigger id="estatus" className="w-full"><SelectValue placeholder="Elige un estado" /></SelectTrigger>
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
                                                        <SelectTrigger id="estatusPago" className="w-full"><SelectValue placeholder="Elige un estado" /></SelectTrigger>
                                                        <SelectContent>
                                                            <SelectItem value="PENDIENTE">Pendiente</SelectItem>
                                                            <SelectItem value="ABONADO">Abonado</SelectItem>
                                                            <SelectItem value="PAGADO">Pagado</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                )}
                                            />
                                        </div>
                                    </>
                                )}
                                <div className={esNuevo ? 'space-y-1.5 sm:col-span-2' : 'space-y-1.5'}>
                                    <Label htmlFor="tipoPago">Forma de pago</Label>
                                    <Controller
                                        name="tipoPago"
                                        control={control}
                                        render={({ field }) => (
                                            <Select value={field.value ?? ''} onValueChange={field.onChange}>
                                                <SelectTrigger id="tipoPago" className="w-full"><SelectValue placeholder="Elige una" /></SelectTrigger>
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
                                    <h3 className="font-sans text-sm font-semibold tracking-normal">Abonos</h3>
                                    <Button type="button" variant="outline" size="sm" onClick={() => setIsAbonosModalOpen(true)}>
                                        <Plus />
                                        Registrar abono
                                    </Button>
                                </div>
                                {abonos.length > 0 && (
                                    <ul className="mt-2 text-sm">
                                        {abonos.map((abono, index) => (
                                            <li key={index} className="flex items-center justify-between">
                                                <span className="text-muted-foreground">{format(formatDateFromTimestamp(abono.fecha), "d 'de' MMMM", { locale: es })}</span>
                                                <span className="flex items-center gap-1">
                                                    <span className="figure">{formatCurrency(abono.monto)}</span>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon-sm"
                                                        className="-mr-2 text-muted-foreground hover:text-danger"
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
                                {totalAbonado > 0 && (
                                    <p className="figure mt-2 flex justify-between border-t border-border pt-2 text-sm font-semibold">
                                        <span>Falta por cobrar</span>
                                        <span>{formatCurrency(restante)}</span>
                                    </p>
                                )}
                                {pagoSugerido && (
                                    <div role="status" className="mt-3 flex items-center justify-between gap-3 rounded-lg bg-warn-bg px-3 py-2 text-sm text-warn">
                                        {pagoSugerido === 'PAGADO' ? 'Los abonos cubren el total.' : 'Hay abonos y el pago sigue pendiente.'}
                                        <Button type="button" variant="outline" size="sm" onClick={() => setValue('estatusPago', pagoSugerido, { shouldDirty: true })}>
                                            Marcar {pagoSugerido === 'PAGADO' ? 'pagado' : 'abonado'}
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </Panel>
                    </aside>
                </div>

                <BarraGuardar
                    guardar={esNuevo ? 'Registrar pedido' : 'Guardar cambios'}
                    guardando={isPending}
                    onCancelar={() => navigate(-1)}
                    resumen={
                        <p aria-live="polite" className="figure leading-tight">
                            <span className="figure-lg block text-xl">{formatCurrency(state.total)}</span>
                            <span className="text-sm text-muted-foreground">{piezas} {piezas === 1 ? 'pieza' : 'piezas'}</span>
                        </p>
                    }
                />
            </form>
            {selectedProduct && (
                <ProductConfigModal
                    producto={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onConfirm={(productoPedido) => dispatch({ type: 'ADD_PRODUCTO', payload: productoPedido })}
                />
            )}
            <AbonosModal
                open={isAbonosModalOpen}
                restante={restante}
                onClose={() => setIsAbonosModalOpen(false)}
                onAgregar={(nuevoAbono) => setAbonos(prev => [...prev, nuevoAbono])}
            />
            {aviso}
        </>
    )
}
