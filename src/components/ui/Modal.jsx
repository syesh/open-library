"use client";
import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
/**
 * Accessible modal built on the native <dialog> element with showModal(),
 * native Esc/top-layer/focus-return support, and Safari light-dismiss fallback.
 */
export default function Modal({ open, onClose, title, hideTitle = false, maxWidthClass = "max-w-md", allowLightDismiss = true, children, }) {
    const dialogRef = useRef(null);
    const titleId = useId();
    const onCloseRef = useRef(onClose);
    useEffect(() => {
        onCloseRef.current = onClose;
    }, [onClose]);
    // Sync React open prop with native dialog modal state
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        if (open && !dialog.open) {
            dialog.showModal();
        }
        else if (!open && dialog.open) {
            dialog.close();
        }
    }, [open]);
    // Listen for native close event (Esc, form[method="dialog"], closedby="any", or .close())
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog)
            return;
        const handleClose = () => {
            dialog.returnValue = "";
            onCloseRef.current();
        };
        dialog.addEventListener("close", handleClose);
        return () => dialog.removeEventListener("close", handleClose);
    }, []);
    // Fallback for browsers without native `closedby="any"` (e.g., Safari)
    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || !allowLightDismiss)
            return;
        if (typeof HTMLDialogElement !== "undefined" &&
            "closedBy" in HTMLDialogElement.prototype) {
            return;
        }
        let pressedOutside = false;
        const isOutside = (e) => {
            const rect = dialog.getBoundingClientRect();
            return (e.clientX < rect.left ||
                e.clientX > rect.right ||
                e.clientY < rect.top ||
                e.clientY > rect.bottom);
        };
        const handlePointerDown = (e) => {
            pressedOutside = isOutside(e);
        };
        const handlePointerUp = (e) => {
            if (pressedOutside && isOutside(e) && dialog.open) {
                dialog.close();
            }
            pressedOutside = false;
        };
        dialog.addEventListener("pointerdown", handlePointerDown);
        dialog.addEventListener("pointerup", handlePointerUp);
        return () => {
            dialog.removeEventListener("pointerdown", handlePointerDown);
            dialog.removeEventListener("pointerup", handlePointerUp);
        };
    }, [allowLightDismiss]);
    return (<dialog ref={dialogRef} aria-labelledby={titleId} {...(allowLightDismiss ? { closedby: "any" } : {})} className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} max-h-[85vh] overflow-y-auto rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-2xl open:flex open:flex-col`}>
      <div className="flex items-start justify-between gap-4">
        <h1 id={titleId} className={hideTitle
            ? "sr-only"
            : "font-serif text-lg font-bold text-gray-900"}>
          {title}
        </h1>
        <button type="button" onClick={() => dialogRef.current?.close()} aria-label={`Close ${title}`} className="ml-auto rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary-container)]">
          <X className="h-5 w-5" aria-hidden="true"/>
        </button>
      </div>
      <div className={hideTitle ? "" : "mt-4"}>{children}</div>
    </dialog>);
}
