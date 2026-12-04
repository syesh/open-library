"use client";

import { CATALOG_CATEGORIES } from "@/lib/bookUtils";

export default function CategoryTabs({ activeTopic, onSelectTopic }) {
  return (
    <div
      role="group"
      aria-label="Filter catalog by category"
      className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0"
    >
      {CATALOG_CATEGORIES.map((cat) => {
        const isActive =
          (!activeTopic && cat.topic === "") || activeTopic === cat.topic;
        return (
          <button
            key={cat.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onSelectTopic(cat.topic)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all ${
              isActive
                ? "bg-gradient-to-r from-[#0f1f33] to-[#1e3a58] text-white shadow-sm"
                : "border border-[var(--color-outline-variant)] bg-white text-[var(--color-ink-muted)] hover:border-[#cfc3b0] hover:bg-[var(--color-paper-container-low)] hover:text-[var(--color-ink)]"
            }`}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
