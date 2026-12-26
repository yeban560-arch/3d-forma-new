import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Check, Info, X } from 'lucide-react';
import { useStore } from '@/store/useStore';

export function Toasts() {
  const toast = useStore((s) => s.toast);
  const clearToast = useStore((s) => s.clearToast);
  const reduceMotion = useReducedMotion();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-4 z-[120] right-4 flex justify-center sm:right-auto sm:justify-start"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.25 }}
            className="pointer-events-auto flex max-w-xl items-center gap-3 border border-champagne/30 bg-obsidian px-4 py-3 text-xs leading-relaxed text-ivory shadow-xl sm:text-sm"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center bg-champagne/15 text-champagne">
              {toast.text.includes('заблокировал') ? (
                <Info size={14} />
              ) : (
                <Check size={14} />
              )}
            </span>
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={clearToast}
              aria-label="Скрыть уведомление"
              className="ml-2 p-1 text-ivory/60 transition hover:text-ivory"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
