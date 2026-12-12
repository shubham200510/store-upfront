import { AnimatePresence, motion, useIsPresent, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import { useId, useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  theme?: 'light' | 'dark';
}

function SheetDialog({ onClose, title, children, footer, theme = 'light' }: Omit<BottomSheetProps, 'isOpen'>) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reduceMotion = useReducedMotion();
  const isPresent = useIsPresent();
  const dark = theme === 'dark';

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';

    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus({ preventScroll: true });
    };
  }, []);

  return (
    <motion.dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden bg-stone-950/45 p-0 backdrop:bg-transparent backdrop-blur-sm"
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.2 }}
      onClick={(event) => {
        if (isPresent && event.target === event.currentTarget) onClose();
      }}
      onCancel={(event) => {
        event.preventDefault();
        if (isPresent) onClose();
      }}
    >
      <motion.div
        className={`absolute inset-x-0 bottom-0 mx-auto flex max-h-[min(88dvh,48rem)] max-w-lg flex-col rounded-t-2xl ${dark ? 'bg-[#17191D] text-[#F5F5F4] [color-scheme:dark]' : 'bg-stone-50 text-stone-900'}`}
        initial={reduceMotion ? false : { y: '100%' }}
        animate={{ y: 0 }}
        exit={reduceMotion ? undefined : { y: '100%' }}
        transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
        <span aria-hidden="true" className={`mx-auto mt-2 h-1 w-9 shrink-0 rounded-full ${dark ? 'bg-[#777C85]' : 'bg-stone-300'}`} />
        <header className={`flex shrink-0 items-center justify-between gap-4 border-b px-5 py-2 ${dark ? 'border-white/10' : 'border-stone-200'}`}>
          <h2 id={titleId} className="text-xl font-semibold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => { if (isPresent) onClose(); }}
            className={`grid size-11 shrink-0 place-items-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${dark ? 'hover:bg-white/10 focus-visible:outline-[#A3E635]' : 'hover:bg-stone-200'}`}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="min-h-0 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <footer className={`max-h-[55dvh] shrink-0 overflow-y-auto border-t px-5 py-3 ${dark ? 'border-white/10' : 'border-stone-200'}`}>{footer}</footer>}
        <div className="h-[env(safe-area-inset-bottom)] shrink-0" />
      </motion.div>
    </motion.dialog>
  );
}

export function BottomSheet({ isOpen, ...dialogProps }: BottomSheetProps) {
  return (
    <AnimatePresence>
      {isOpen && <SheetDialog key="bottom-sheet" {...dialogProps} />}
    </AnimatePresence>
  );
}
