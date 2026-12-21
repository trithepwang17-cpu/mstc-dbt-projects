import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[80] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] sm:w-auto pointer-events-none">
      {toasts.map((toast) => {
        const styleMap = {
          success: {
            bg: 'bg-slate-900 text-white border-emerald-500/40',
            icon: <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />,
          },
          info: {
            bg: 'bg-slate-900 text-white border-sky-500/40',
            icon: <Info className="h-5 w-5 text-sky-400 shrink-0" />,
          },
          warning: {
            bg: 'bg-slate-900 text-white border-amber-500/40',
            icon: <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />,
          },
          error: {
            bg: 'bg-slate-900 text-white border-rose-500/40',
            icon: <XCircle className="h-5 w-5 text-rose-400 shrink-0" />,
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 shadow-xl backdrop-blur-md transition-[opacity,transform] ${styleMap.bg}`}
          >
            {styleMap.icon}
            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
