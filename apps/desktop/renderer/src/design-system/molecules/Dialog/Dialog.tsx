import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Button, type ButtonProps } from '../../atoms/Button';
import { Text } from '../../atoms/Text';
import { X } from '../../foundations/icons';
import { cn } from '../../foundations/cn';

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  closeLabel: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
}

export function Dialog({ open, onOpenChange, title, description, closeLabel, children, footer, className }: DialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-text-primary/40" />
        <DialogPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 flex max-h-[85vh] w-[min(92vw,32rem)] -translate-x-1/2 -translate-y-1/2 flex-col gap-4',
            'rounded-xl border border-border bg-surface-base p-6 shadow-lg focus:outline-none',
            className,
          )}
        >
          <div className="flex flex-col gap-1">
            <DialogPrimitive.Title asChild><Text as="h2" variant="heading-md">{title}</Text></DialogPrimitive.Title>
            {description && <DialogPrimitive.Description asChild><Text as="p" variant="body-sm" tone="secondary">{description}</Text></DialogPrimitive.Description>}
          </div>
          {children}
          {footer && <div className="flex justify-end gap-2">{footer}</div>}
          <DialogPrimitive.Close asChild>
            <button type="button" aria-label={closeLabel} className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-md text-text-secondary hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-interactive-primary">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface ConfirmButtonProps extends Omit<ButtonProps, 'onClick'> {
  title: string;
  description?: string;
  cancelLabel: string;
  confirmLabel: string;
  closeLabel: string;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmButton({ title, description, cancelLabel, confirmLabel, closeLabel, onConfirm, children, variant, ...buttonProps }: ConfirmButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const confirm = async () => {
    setBusy(true);
    try { await onConfirm(); setOpen(false); } finally { setBusy(false); }
  };
  return (
    <>
      <Button variant={variant} onClick={() => setOpen(true)} {...buttonProps}>{children}</Button>
      <Dialog open={open} onOpenChange={setOpen} title={title} description={description} closeLabel={closeLabel} footer={
        <>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>{cancelLabel}</Button>
          <Button variant={variant} onClick={confirm} disabled={busy}>{confirmLabel}</Button>
        </>
      } />
    </>
  );
}
