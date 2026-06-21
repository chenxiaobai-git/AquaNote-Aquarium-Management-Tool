import React, { useEffect, useState, useCallback } from 'react';
import { AlertCircle, CheckCircle2, X, ClipboardList, Zap } from 'lucide-react';

interface ToastItem {
  id: string;
  type: 'urgent' | 'todo';
  title: string;
  message: string;
}

let pushToast: ((toast: Omit<ToastItem, 'id'>) => void) | null = null;

export function showUrgentNotification(title: string, message: string) {
  pushToast?.({ type: 'urgent', title, message });
}

export function showTodoNotification(title: string, message: string) {
  pushToast?.({ type: 'todo', title, message });
}

export default function NotificationToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    pushToast = (t) => {
      const id = `${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { ...t, id }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((x) => x.id !== id));
      }, 3500);
    };
    return () => { pushToast = null; };
  }, []);

  const remove = useCallback((id: string) => {
    setToasts((prev) => prev.filter((x) => x.id !== id));
  }, []);

  return (
    <div className="fixed top-3 right-3 z-[9998] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-2.5 px-3.5 py-2.5 rounded-lg shadow-lg border text-xs max-w-[260px] animate-toast-in"
          style={{
            background: t.type === 'urgent'
              ? 'hsl(0 80% 55% / 0.92)'
              : 'hsl(191 100% 42% / 0.92)',
            borderColor: t.type === 'urgent'
              ? 'hsl(0 80% 65% / 0.5)'
              : 'hsl(191 100% 60% / 0.5)',
            color: '#fff',
            backdropFilter: 'blur(8px)',
          }}
        >
          {t.type === 'urgent' ? (
            <Zap className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          ) : (
            <ClipboardList className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-[11px] leading-tight">{t.title}</p>
            <p className="opacity-90 text-[10px] mt-0.5 leading-relaxed">{t.message}</p>
          </div>
          <button
            onClick={() => remove(t.id)}
            className="shrink-0 p-0.5 rounded hover:bg-white/20 transition-colors -mt-0.5 -mr-1"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      ))}
    </div>
  );
}
