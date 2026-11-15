import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { useDevice } from '../contexts/DeviceContext';

export default function Toast() {
  const { toasts, removeToast } = useDevice();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full">
      {toasts.map((toast) => {
        let Icon = Info;
        let colorClass = 'bg-slate-900 border-slate-700 text-slate-200';

        if (toast.type === 'success') {
          Icon = CheckCircle2;
          colorClass = 'bg-slate-900/95 border-emerald-500/40 text-emerald-300';
        } else if (toast.type === 'warning') {
          Icon = AlertTriangle;
          colorClass = 'bg-slate-900/95 border-amber-500/40 text-amber-300';
        } else if (toast.type === 'error') {
          Icon = AlertCircle;
          colorClass = 'bg-slate-900/95 border-rose-500/40 text-rose-300';
        }

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-xl border shadow-xl backdrop-blur-md transition-all duration-200 ${colorClass}`}
          >
            <Icon className="h-4 w-4 shrink-0 mt-0.5" />
            <div className="flex-1 text-xs leading-relaxed font-medium">
              {toast.message}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
