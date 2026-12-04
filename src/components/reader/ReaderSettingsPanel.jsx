"use client";
import { BookOpen, Moon, RotateCcw, ScrollText, Sparkles, Sun, Type, X, } from "lucide-react";
export default function ReaderSettingsPanel({ open, settings, onClose, onThemeChange, onFontFamilyChange, onFlowModeChange, onAdjustFontSize, onAdjustLineHeight, onReset, }) {
    if (!open)
        return null;
    return (<aside aria-label="Appearance and reading controls" className="absolute bottom-4 right-4 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-gray-200 bg-white p-5 text-gray-900 shadow-2xl sm:right-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <h2 className="font-serif text-sm font-bold text-gray-900">
          Appearance &amp; Controls
        </h2>
        <div className="flex items-center gap-1">
          <button type="button" onClick={onReset} aria-label="Reset appearance to defaults" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true"/>
          </button>
          <button type="button" onClick={onClose} aria-label="Close appearance settings" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors">
            <X className="h-4 w-4" aria-hidden="true"/>
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-4 text-xs">
        {/* Reading Layout Mode */}
        <fieldset>
          <legend className="mb-1.5 font-semibold text-gray-700">
            Reading Layout Mode
          </legend>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={settings.flowMode === "scrolled"} onClick={() => onFlowModeChange("scrolled")} className={`flex items-center justify-center gap-1.5 rounded-lg border-2 p-2.5 font-medium transition-all ${settings.flowMode === "scrolled"
            ? "border-[var(--color-primary-container)] bg-sky-50 font-bold text-[var(--color-primary-container)] shadow-xs"
            : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
              <ScrollText className="h-4 w-4" aria-hidden="true"/>
              <span>Vertical Scroll</span>
            </button>

            <button type="button" aria-pressed={settings.flowMode === "paginated"} onClick={() => onFlowModeChange("paginated")} className={`flex items-center justify-center gap-1.5 rounded-lg border-2 p-2.5 font-medium transition-all ${settings.flowMode === "paginated"
            ? "border-[var(--color-primary-container)] bg-sky-50 font-bold text-[var(--color-primary-container)] shadow-xs"
            : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
              <BookOpen className="h-4 w-4" aria-hidden="true"/>
              <span>Page Cards</span>
            </button>
          </div>
        </fieldset>

        {/* Color Theme Picker */}
        <fieldset>
          <legend className="mb-1.5 font-semibold text-gray-700">
            Color Mode
          </legend>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" aria-pressed={settings.theme === "light"} onClick={() => onThemeChange("light")} className={`flex items-center justify-center gap-1 rounded-lg border-2 bg-[#FAF9F6] p-2 font-medium transition-all ${settings.theme === "light"
            ? "border-[var(--color-primary-container)] font-bold text-black shadow-xs"
            : "border-gray-200 text-gray-700 hover:border-gray-300"}`}>
              <Sun className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Paper</span>
            </button>

            <button type="button" aria-pressed={settings.theme === "sepia"} onClick={() => onThemeChange("sepia")} className={`flex items-center justify-center gap-1 rounded-lg border-2 bg-[#F4ECD8] p-2 font-medium text-[#5B4636] transition-all ${settings.theme === "sepia"
            ? "border-[var(--color-primary-container)] font-bold shadow-xs"
            : "border-gray-200 hover:border-gray-300"}`}>
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Sepia</span>
            </button>

            <button type="button" aria-pressed={settings.theme === "dark"} onClick={() => onThemeChange("dark")} className={`flex items-center justify-center gap-1 rounded-lg border-2 bg-[#121212] p-2 font-medium transition-all ${settings.theme === "dark"
            ? "border-sky-400 font-bold text-white shadow-xs"
            : "border-gray-700 text-gray-300 hover:border-gray-600"}`}>
              <Moon className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Night</span>
            </button>
          </div>
        </fieldset>

        {/* Font Family Picker */}
        <fieldset>
          <legend className="mb-1.5 font-semibold text-gray-700">
            Typography
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {[
            { id: "serif", label: "Serif", cls: "font-serif" },
            { id: "sans", label: "Sans", cls: "font-sans" },
            { id: "mono", label: "Mono", cls: "font-mono" },
        ].map((opt) => (<button key={opt.id} type="button" aria-pressed={settings.fontFamily === opt.id} onClick={() => onFontFamilyChange(opt.id)} className={`rounded-lg border-2 p-2 text-center transition-all ${opt.cls} ${settings.fontFamily === opt.id
                ? "border-[var(--color-primary-container)] bg-gray-100 font-bold text-gray-900"
                : "border-gray-200 text-gray-700 hover:bg-gray-50"}`}>
                {opt.label}
              </button>))}
          </div>
        </fieldset>

        {/* Font Size Controls */}
        <div>
          <span className="mb-1.5 block font-semibold text-gray-700">
            Text Size (14px &ndash; 24px)
          </span>
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-2">
            <button type="button" onClick={() => onAdjustFontSize(-1)} disabled={settings.fontSize <= 14} aria-label="Decrease text size" className="flex h-8 w-12 items-center justify-center rounded-md bg-white font-bold text-gray-800 shadow-xs hover:bg-gray-100 disabled:opacity-30">
              <Type className="h-3 w-3" aria-hidden="true"/>
              <span className="ml-0.5 text-[10px]">-</span>
            </button>

            <span className="font-mono text-xs font-bold text-gray-800">
              {settings.fontSize}px
            </span>

            <button type="button" onClick={() => onAdjustFontSize(1)} disabled={settings.fontSize >= 24} aria-label="Increase text size" className="flex h-8 w-12 items-center justify-center rounded-md bg-white font-bold text-gray-800 shadow-xs hover:bg-gray-100 disabled:opacity-30">
              <Type className="h-4 w-4" aria-hidden="true"/>
              <span className="ml-0.5 text-[10px]">+</span>
            </button>
          </div>
        </div>

        {/* Line Height Controls */}
        <div>
          <span className="mb-1.5 block font-semibold text-gray-700">
            Line Spacing (1.4 &ndash; 2.2)
          </span>
          <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-2">
            <button type="button" onClick={() => onAdjustLineHeight(-0.1)} disabled={settings.lineHeight <= 1.4} aria-label="Decrease line spacing" className="flex h-8 w-12 items-center justify-center rounded-md bg-white font-bold text-gray-800 shadow-xs hover:bg-gray-100 disabled:opacity-30">
              &minus;
            </button>

            <span className="font-mono text-xs font-bold text-gray-800">
              {settings.lineHeight.toFixed(1)}
            </span>

            <button type="button" onClick={() => onAdjustLineHeight(0.1)} disabled={settings.lineHeight >= 2.2} aria-label="Increase line spacing" className="flex h-8 w-12 items-center justify-center rounded-md bg-white font-bold text-gray-800 shadow-xs hover:bg-gray-100 disabled:opacity-30">
              +
            </button>
          </div>
        </div>
      </div>
    </aside>);
}
