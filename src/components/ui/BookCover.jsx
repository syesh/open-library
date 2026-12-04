"use client";
import { useMemo, useState } from "react";
import { BookOpen } from "lucide-react";
import { buildCoverCandidates } from "@/lib/bookUtils";
export default function BookCover({ src, bookId, title, author, className = "", priority = false, }) {
    const candidates = useMemo(() => buildCoverCandidates(src, bookId), [src, bookId]);
    const candidatesKey = candidates.join("|");
    const [prevKey, setPrevKey] = useState(candidatesKey);
    const [attemptIndex, setAttemptIndex] = useState(0);
    if (candidatesKey !== prevKey) {
        setPrevKey(candidatesKey);
        setAttemptIndex(0);
    }
    const activeSrc = candidates[attemptIndex];
    if (!activeSrc) {
        return (<div className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1a2b3c] via-[#122233] to-[#041627] p-4 text-center text-white ${className}`}>
        <BookOpen className="mb-2 h-7 w-7 text-amber-200/70" aria-hidden="true"/>
        <span className="font-serif text-xs font-bold leading-snug line-clamp-3">
          {title}
        </span>
        {author && (<span className="mt-1 text-[10px] text-sky-200/75 line-clamp-1">
            {author}
          </span>)}
      </div>);
    }
    return (<div className="relative h-full w-full bg-[var(--color-paper-container)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={activeSrc} alt={`Cover of ${title}`} loading={priority ? "eager" : "lazy"} decoding="async" fetchPriority={priority ? "high" : "auto"} onError={() => setAttemptIndex((idx) => idx + 1)} className={`h-full w-full object-cover ${className}`}/>
    </div>);
}
