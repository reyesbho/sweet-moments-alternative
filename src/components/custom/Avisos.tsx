import { Toaster } from 'sonner';
import { useIsMobile } from '@/hooks/use-mobile';

// Notificaciones: en teléfono salen arriba para no tapar las pestañas ni la barra de guardar
export const Avisos = () => (
    <Toaster
        position={useIsMobile() ? 'top-center' : 'bottom-right'}
        containerAriaLabel="Notificaciones"
        style={{ fontFamily: 'var(--font-sans)' }}
        toastOptions={{
            style: { borderRadius: '0.625rem', borderColor: 'var(--border)', color: 'var(--foreground)', fontSize: '0.875rem' },
            classNames: { success: '[&_[data-icon]]:text-pistache', error: '[&_[data-icon]]:text-cereza', actionButton: 'bg-cacao! font-semibold! h-8! px-3!' },
        }}
    />
);
