import { Toaster as Sonner } from 'sonner';

export function Toaster() {
  return (
    <Sonner
      theme="light"
      position="bottom-right"
      richColors
      toastOptions={{
        classNames: {
          toast: 'border-border bg-surface-base font-ui text-text-primary shadow-lg',
          description: 'text-text-secondary',
        },
      }}
    />
  );
}
