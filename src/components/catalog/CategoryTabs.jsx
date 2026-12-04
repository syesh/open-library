"use client";
import { CATALOG_CATEGORIES } from "@/lib/bookUtils";
export default function CategoryTabs({ activeTopic, onSelectTopic, }) {
    return (<div role="group" aria-label="Filter catalog by category" className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0">
      {CATALOG_CATEGORIES.map((cat) => {
            const isActive = (!activeTopic && cat.topic === "") || activeTopic === cat.topic;
            return (<button key={cat.id} type="button" aria-pressed={isActive} onClick={() => onSelectTopic(cat.topic)} className={`whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-bold transition-all ${isActive
                    ? "bg-[var(--color-primary-container)] text-white shadow-xs"
                    : "border border-[var(--color-outline-variant)] bg-white text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-container-low)] hover:text-[var(--color-ink)]"}`}>
            {cat.label}
          </button>);
        })}
    </div>);
}
