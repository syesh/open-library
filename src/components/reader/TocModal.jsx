"use client";
import Modal from "@/components/ui/Modal";
function TocList({ items, currentHref, depth, onSelect, }) {
    return (<ul className={depth > 0 ? "mt-1 space-y-1 pl-4" : "space-y-1"}>
      {items.map((item, idx) => {
            const cleanHref = item.href?.split("#")[0] || "";
            const isCurrent = Boolean(currentHref) &&
                Boolean(cleanHref) &&
                currentHref.includes(cleanHref);
            return (<li key={`${item.id || item.href || idx}-${depth}`}>
            <button type="button" onClick={() => {
                    if (item.href)
                        onSelect(item.href);
                }} aria-current={isCurrent ? "location" : undefined} className={`w-full truncate rounded-md px-3 py-2 text-left font-serif text-xs transition-colors ${isCurrent
                    ? "bg-sky-50 font-bold text-[var(--color-primary-container)]"
                    : "text-gray-800 hover:bg-gray-100"}`}>
              {item.label ? item.label.trim() : `Chapter ${idx + 1}`}
            </button>
            {item.subitems && item.subitems.length > 0 && (<TocList items={item.subitems} currentHref={currentHref} depth={depth + 1} onSelect={onSelect}/>)}
          </li>);
        })}
    </ul>);
}
export default function TocModal({ open, toc, currentHref, onClose, onSelectChapter, }) {
    return (<Modal open={open} onClose={onClose} title="Table of Contents" maxWidthClass="max-w-md">
      <nav aria-label="Table of contents" className="max-h-[60vh] overflow-y-auto pr-1">
        {toc.length === 0 ? (<p className="py-6 text-center text-xs text-gray-500">
            No table of contents available for this edition.
          </p>) : (<TocList items={toc} currentHref={currentHref} depth={0} onSelect={(href) => {
                onSelectChapter(href);
                onClose();
            }}/>)}
      </nav>
    </Modal>);
}
