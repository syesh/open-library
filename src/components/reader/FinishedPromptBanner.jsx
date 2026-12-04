"use client";
import { CheckCircle2 } from "lucide-react";
export default function FinishedPromptBanner({ visible, bookTitle, onMarkFinished, onDismiss, }) {
    if (!visible)
        return null;
    return (<div role="status" aria-live="polite" className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 rounded-xl border border-emerald-200 bg-white p-5 text-gray-900 shadow-2xl">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true"/>
        </div>
        <div>
          <h2 className="font-serif text-sm font-bold text-gray-900">
            Finished Reading?
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-gray-600">
            You&rsquo;ve reached the end of <strong>{bookTitle || "this book"}</strong>. Would you like to mark it as completed?
          </p>
          <div className="mt-3 flex items-center gap-2">
            <button type="button" onClick={onMarkFinished} className="rounded-md bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors">
              Yes, Mark Finished
            </button>
            <button type="button" onClick={onDismiss} className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors">
              Not Yet
            </button>
          </div>
        </div>
      </div>
    </div>);
}
