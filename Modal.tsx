import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useBodyScrollLock } from '@/hooks/useEnvironment';

let openModalCount = 0;

function lockRootInert() {
  openModalCount += 1;
  document.getElementById('root')?.setAttribute('inert', '');
}

function unlockRootInert() {
  openModalCount = Math.max(0, openModalCount - 1);
  if (openModalCount === 0) {
    document.getElementById('root')?.removeAttribute('inert');
  }
}

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: 'dialog' | 'fullscreen';
  labelledBy?: string;
}

export function Modal({
  open,
  onClose,
  title,
  children,
  variant = 'dialog',
  labelledBy = 'modal-title',
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    lockRootInert();
    const previouslyFocused = document.activeElement as HTMLElement | null;

    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelector<HTMLElement>(
        '[data-autofocus], button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      focusable?.focus({ preventScroll: true });
    }, 40);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);

      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      unlockRootInert();
      window.clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown, true);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const isFull = variant === 'fullscreen';

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className={`fixed inset-0 z-[80] flex overflow-clip ${
            isFull ? '' : 'items-center justify-center p-3 sm:p-6'
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.28 }}
          role="presentation"
        >
          {!isFull && (
            <div
              className="absolute inset-0 bg-obsidian/65 backdrop-blur-[3px]"
              onClick={onClose}
              aria-hidden="true"
            />
          )}
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            aria-labelledby={isFull ? undefined : labelledBy}
            initial={reduceMotion ? false : { opacity: 0, y: isFull ? 18 : 26, scale: isFull ? 1 : 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
            transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 1, 0.36, 1] }}
            className={
              isFull
                ? 'relative h-full w-full overflow-clip bg-ivory text-obsidian'
                : 'relative max-h-[92dvh] w-full max-w-5xl overflow-y-auto rounded-none bg-ivory text-obsidian shadow-2xl config-scroll'
            }
          >
            {!isFull && (
              <>
                <h2 id={labelledBy} className="sr-only">
                  {title}
                </h2>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Закрыть окно"
                  className="absolute top-4 right-4 z-20 flex h-11 w-11 items-center justify-center border border-obsidian/15 bg-ivory/95 text-obsidian transition hover:bg-obsidian hover:text-ivory sm:top-5 sm:right-5"
                >
                  <X size={20} strokeWidth={1.5} />
                </button>
              </>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
