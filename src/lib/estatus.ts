import type { EstatusPago, EstatusPedido, TipoPago } from "@/interfaces/pedidos-response";

// Tono de cada estatus. Cereza solo para urgencia (pago pendiente, cancelado);
// "por hacer" usa caramelo, no amarillo de alerta. Igual que en la app móvil.
export type Tono = 'ok' | 'warn' | 'danger' | 'neutral';

export const tonoClases: Record<Tono, string> = {
    ok: 'bg-ok-bg text-ok border-ok-border',
    warn: 'bg-warn-bg text-warn border-warn-border',
    danger: 'bg-danger-bg text-danger border-danger-border',
    neutral: 'bg-neutral-bg text-neutral border-neutral-border',
};

export const estatusPedido: Record<EstatusPedido, { label: string; tono: Tono }> = {
    TODO: { label: 'Por hacer', tono: 'warn' },
    DONE: { label: 'Entregado', tono: 'ok' },
    CANCELED: { label: 'Cancelado', tono: 'danger' },
    DELETE: { label: 'Eliminado', tono: 'neutral' },
};

export const estatusPago: Record<EstatusPago, { label: string; tono: Tono }> = {
    PENDIENTE: { label: 'Pago pendiente', tono: 'danger' },
    ABONADO: { label: 'Abonado', tono: 'warn' },
    PAGADO: { label: 'Pagado', tono: 'ok' },
};

export const tipoPagoLabel: Record<TipoPago, string> = {
    EFECTIVO: 'Efectivo',
    TRANSFERENCIA: 'Transferencia',
};
