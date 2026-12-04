"use client";
import { ArrowLeft, BookOpen, CheckCircle2, Heart, List, ScrollText, Settings, User, } from "lucide-react";
export default function ReaderToolbar({ title, chapterTitle, progressPercent, flowMode, isGuest, isFinished, isFavorite, hasToc, isSettingsOpen, onBack, onToggleFlowMode, onToggleFinished, onToggleFavorite, onOpenToc, onToggleSettings, onSignInClick, }) {
    return (<header className="z-30 flex shrink-0 items-center justify-between border-b border-black/10 px-4 py-2.5 backdrop-blur-xs">
      <div className="flex min-w-0 items-center gap-3">
        <button type="button" onClick={onBack} aria-label="Back to catalog" className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold hover:bg-black/5 transition-colors">
          <ArrowLeft className="h-4 w-4" aria-hidden="true"/>
          <span className="hidden sm:inline">Back</span>
        </button>

        {title && (<div className="max-w-[160px] truncate sm:max-w-xs md:max-w-md">
            <h1 className="truncate font-serif text-xs font-bold sm:text-sm">
              {title}
            </h1>
            {chapterTitle && (<p className="truncate font-sans text-[11px] opacity-70">
                {chapterTitle}
              </p>)}
          </div>)}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        {isGuest && (<button type="button" onClick={onSignInClick} className="hidden items-center gap-1 rounded-full border border-amber-300/60 bg-amber-100/80 px-2.5 py-1 text-[10px] font-semibold text-amber-900 hover:bg-amber-200/80 transition-colors lg:inline-flex">
            <User className="h-3 w-3" aria-hidden="true"/>
            <span>Sign In to Save Progress</span>
          </button>)}

        {/* Quick Layout Mode Switch */}
        <button type="button" onClick={onToggleFlowMode} aria-label={flowMode === "scrolled"
            ? "Switch to page-by-page mode"
            : "Switch to continuous scroll mode"} className="hidden items-center gap-1 rounded-lg border border-current/15 px-2.5 py-1 text-[11px] font-semibold hover:bg-black/5 transition-colors sm:inline-flex">
          {flowMode === "scrolled" ? (<>
              <ScrollText className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Scroll</span>
            </>) : (<>
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true"/>
              <span>Pages</span>
            </>)}
        </button>

        {/* Toggle Finished Status */}
        <button type="button" onClick={onToggleFinished} aria-pressed={isFinished} aria-label={isFinished ? "Mark book as still reading" : "Mark book as finished"} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${isFinished
            ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
            : "border border-current/15 hover:bg-black/5"}`}>
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true"/>
          <span className="hidden sm:inline">
            {isFinished ? "Finished" : "Mark Finished"}
          </span>
        </button>

        {!isFinished && (<span aria-label={`Reading progress ${progressPercent} percent`} className="px-1 font-mono text-xs font-medium opacity-80">
            {progressPercent}%
          </span>)}

        <button type="button" onClick={onToggleFavorite} aria-pressed={isFavorite} aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"} className={`rounded-lg p-2 transition-colors ${isFavorite ? "text-rose-500" : "hover:bg-black/5"}`}>
          <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} aria-hidden="true"/>
        </button>

        {hasToc && (<button type="button" onClick={onOpenToc} aria-label="Open table of contents" className="rounded-lg p-2 hover:bg-black/5 transition-colors">
            <List className="h-4 w-4" aria-hidden="true"/>
          </button>)}

        <button type="button" onClick={onToggleSettings} aria-expanded={isSettingsOpen} aria-label="Appearance and layout settings" className={`rounded-lg p-2 transition-colors ${isSettingsOpen ? "bg-black/10" : "hover:bg-black/5"}`}>
          <Settings className="h-4 w-4" aria-hidden="true"/>
        </button>
      </div>
    </header>);
}
