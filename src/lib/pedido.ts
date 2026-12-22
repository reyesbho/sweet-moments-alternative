import type { Abono, Pedido } from "@/interfaces/pedidos-response";
import { startOfDay } from "date-fns";
import { formatDateFromTimestamp } from "./format-date";

export const sumaAbonos = (abonos: Abono[] = []): number =>
    abonos.reduce((acc, a) => acc + a.monto, 0);

// Lo que falta cobrar. Pagado y cancelado no deben nada (mismo criterio que la app móvil)
export const porCobrar = (pedido: Pedido): number => {
    if (pedido.estatusPago === 'PAGADO' || pedido.estatus === 'CANCELED') return 0;
    return Math.max(pedido.total - sumaAbonos(pedido.abonos), 0);
}

export const entregaDe = (pedido: Pedido): Date => formatDateFromTimestamp(pedido.fechaEntrega);

export const piezasLabel = (pedido: Pedido): string => {
    const n = pedido.productos.reduce((sum, p) => sum + p.cantidad, 0);
    return `${n} ${n === 1 ? 'pieza' : 'piezas'}`;
}

// "2 Rosca de reyes, 1 Pastel de tres leches"
export const resumenProductos = (pedido: Pedido): string =>
    pedido.productos.map(p => `${p.cantidad} ${p.producto.name}`).join(', ');

// Su día de entrega ya pasó y nadie lo marcó como entregado
export const sinCerrar = (pedido: Pedido): boolean =>
    pedido.estatus === 'TODO' && entregaDe(pedido) < startOfDay(new Date());

export const contarEntregas = (n: number): string => `${n} ${n === 1 ? 'entrega' : 'entregas'}`;
