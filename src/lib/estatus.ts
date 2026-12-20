import type { EstatusPago, EstatusPedido, EtapaPedido, TipoPago } from "@/interfaces/pedidos-response";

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

// Etapas de cocina en el orden en que se trabajan
export const ETAPAS: EtapaPedido[] = ['SIN_EMPEZAR', 'HORNEANDO', 'PREPARACION', 'LISTO'];

export const etapaPedido: Record<EtapaPedido, { label: string; corto: string }> = {
    SIN_EMPEZAR: { label: 'Sin empezar', corto: 'Sin empezar' },
    HORNEANDO: { label: 'Horneando', corto: 'Horneando' },
    PREPARACION: { label: 'En preparación', corto: 'Preparación' },
    LISTO: { label: 'Listo para entrega', corto: 'Listo' },
};

// Color de cada etapa: franja superior del ticket y botón activo
export const etapaColor: Record<EtapaPedido, { franja: string, activo: string }> = {
    SIN_EMPEZAR: { franja: 'bg-neutral-border', activo: 'bg-neutral text-white border-neutral' },
    HORNEANDO: { franja: 'bg-caramelo-claro', activo: 'bg-caramelo text-white border-caramelo' },
    PREPARACION: { franja: 'bg-cacao', activo: 'bg-cacao text-white border-cacao' },
    LISTO: { franja: 'bg-pistache', activo: 'bg-pistache text-white border-pistache' },
};
