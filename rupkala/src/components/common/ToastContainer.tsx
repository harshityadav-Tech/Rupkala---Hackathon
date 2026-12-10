import React from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, AlertCircle, Sparkles, Briefcase, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-3">
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`pointer-events-auto rounded-2xl p-4 shadow-xl border backdrop-blur-md flex items-start gap-3 transition-all transform animate-in slide-in-from-bottom-3 duration-300 ${
            toast.type === 'lead'
              ? 'bg-gradient-to-br from-indigo-900 to-indigoCraft-700 text-white border-indigo-500/40 shadow-indigo-900/30'
              : toast.type === 'success'
              ? 'bg-white text-gray-800 border-emerald-200 shadow-emerald-500/10'
              : toast.type === 'warning'
              ? 'bg-white text-gray-800 border-amber-300 shadow-amber-500/10'
              : 'bg-white text-gray-800 border-terracotta-200 shadow-terracotta-500/10'
          }`}
        >
          <div className="mt-0.5">
            {toast.type === 'lead' ? (
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-indigo-950 flex items-center justify-center font-bold">
                💼
              </div>
            ) : toast.type === 'success' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-500" />
            ) : toast.type === 'warning' ? (
              <AlertCircle className="w-6 h-6 text-amber-500" />
            ) : (
              <Sparkles className="w-6 h-6 text-terracotta-500" />
            )}
          </div>

          <div className="flex-1">
            <h4 className={`text-xs font-bold ${toast.type === 'lead' ? 'text-amber-300' : 'text-indigoCraft-600'}`}>
              {toast.title}
            </h4>
            <p className={`text-xs mt-0.5 leading-relaxed ${toast.type === 'lead' ? 'text-gray-200' : 'text-gray-600'}`}>
              {toast.message}
            </p>
          </div>

          <button
            onClick={() => removeToast(toast.id)}
            className={`p-1 rounded-lg transition-colors ${
              toast.type === 'lead' ? 'hover:bg-white/10 text-gray-300' : 'hover:bg-gray-100 text-gray-400'
            }`}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
