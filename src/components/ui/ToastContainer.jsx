"use client";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useToast } from "@/context/ToastContext";
export default function ToastContainer() {
    const { toasts, dismissToast } = useToast();
    if (toasts.length === 0)
        return null;
    return (<div aria-live="polite" aria-atomic="false" className="fixed bottom-4 right-4 z-50 flex max-w-sm flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
            const variantStyles = toast.variant === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : toast.variant === "error"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-[var(--color-outline-variant)] bg-white text-[var(--color-ink)]";
            return (<div key={toast.id} role="status" className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-lg ${variantStyles}`}>
            {toast.variant === "success" ? (<CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true"/>) : toast.variant === "error" ? (<AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true"/>) : (<Info className="h-4 w-4 shrink-0 text-[var(--color-secondary-blue)]" aria-hidden="true"/>)}
            <span className="flex-1">{toast.message}</span>
            <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification" className="rounded p-0.5 opacity-60 hover:opacity-100 transition-opacity">
              <X className="h-3.5 w-3.5" aria-hidden="true"/>
            </button>
          </div>);
        })}
    </div>);
}
