"use client";
import { memo } from "react";
import Link from "next/link";
import { Heart, BookOpen, Download, CheckCircle2 } from "lucide-react";
import { useLibrary } from "@/context/LibraryContext";
import { formatAuthors, getCoverUrl } from "@/lib/bookUtils";
import BookCover from "@/components/ui/BookCover";
const BookCard = memo(function BookCard({ book }) {
    const { isFavorite, toggleFavorite, progressMap, setBookFinished } = useLibrary();
    const isFav = isFavorite(book.id);
    const progress = progressMap[book.id];
    const isFinished = Boolean(progress?.finished);
    const coverUrl = getCoverUrl(book);
    const authorName = formatAuthors(book.authors);
    const handleFavoriteClick = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const favItem = {
            book_id: book.id,
            title: book.title,
            author: authorName,
            cover_url: coverUrl,
        };
        await toggleFavorite(favItem);
    };
    const handleToggleFinished = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await setBookFinished(book.id, !isFinished);
    };
    const progressPct = progress ? Math.round(progress.progress_percent) : 0;
    return (<article className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[var(--color-outline-variant)]/80 bg-white p-3 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--color-outline-soft)] hover:shadow-md">
      {/* Cover Image Container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-[var(--color-paper-container)] shadow-xs">
        <BookCover src={coverUrl} bookId={book.id} title={book.title} author={authorName} className="transition-transform duration-300 group-hover:scale-105"/>

        {/* Progress / Finished Badge */}
        {progress && (<div className="absolute left-2 top-2 z-10">
            {progress.finished ? (<span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true"/>
                Finished
              </span>) : progressPct > 0 ? (<span className="inline-flex items-center rounded-full bg-[var(--color-primary-scholarly)]/90 px-2 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm">
                {progressPct}%
              </span>) : null}
          </div>)}

        {/* Favorite Button */}
        <button type="button" onClick={handleFavoriteClick} aria-pressed={isFav} aria-label={isFav
            ? `Remove ${book.title} from favorites`
            : `Add ${book.title} to favorites`} className={`absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 backdrop-blur-md transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${isFav
            ? "bg-rose-500 text-white shadow-sm"
            : "bg-black/40 text-white hover:bg-black/60"}`}>
          <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} aria-hidden="true"/>
        </button>

        {/* Bottom Cover Progress Strip */}
        {progress && !progress.finished && progressPct > 0 && (<div className="absolute bottom-0 left-0 right-0 z-10 h-1 bg-black/25">
            <div className="h-full bg-amber-300" style={{ width: `${progressPct}%` }}/>
          </div>)}

        {/* Hover / Focus Quick Read Overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 backdrop-blur-[1px] transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100">
          <Link href={`/read/${book.id}`} aria-label={`Read ${book.title}`} className="flex items-center gap-1.5 rounded-lg bg-[var(--color-paper)] px-4 py-2 text-xs font-bold text-[var(--color-ink)] shadow-md hover:bg-white transition-colors">
            <BookOpen className="h-4 w-4 text-[var(--color-primary-container)]" aria-hidden="true"/>
            <span>
              {progress && !progress.finished && progressPct > 0
            ? "Resume"
            : "Read Now"}
            </span>
          </Link>
        </div>
      </div>

      {/* Book Metadata */}
      <div className="mt-3 flex flex-1 flex-col justify-between gap-2.5">
        <div>
          <h3 className="font-serif text-sm font-bold leading-snug text-[var(--color-ink)] line-clamp-2">
            <Link href={`/read/${book.id}`} className="hover:text-[var(--color-secondary-blue)] transition-colors">
              {book.title}
            </Link>
          </h3>
          <p className="mt-1 font-sans text-xs font-medium text-[var(--color-ink-muted)] line-clamp-1">
            {authorName}
          </p>
        </div>

        <div className="flex items-center justify-between gap-1 border-t border-[var(--color-paper-container)] pt-2 text-[11px] text-[var(--color-ink-muted)]">
          <button type="button" onClick={handleToggleFinished} aria-pressed={isFinished} aria-label={isFinished
            ? `Unmark ${book.title} as finished`
            : `Mark ${book.title} as finished`} className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-semibold transition-colors ${isFinished
            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
            : "text-[var(--color-ink-muted)] hover:bg-[var(--color-paper-container)] hover:text-[var(--color-ink)]"}`}>
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true"/>
            <span>{isFinished ? "Done" : "Mark Done"}</span>
          </button>

          <span className="hidden items-center gap-0.5 text-[10px] opacity-75 xl:inline-flex" aria-label={`${book.download_count.toLocaleString()} downloads`}>
            <Download className="h-3 w-3" aria-hidden="true"/>
            {book.download_count >= 1000
            ? `${(book.download_count / 1000).toFixed(1)}k`
            : book.download_count}
          </span>

          <Link href={`/read/${book.id}`} aria-label={`Open EPUB for ${book.title}`} className="font-semibold text-[var(--color-secondary-blue)] hover:underline">
            Read &rarr;
          </Link>
        </div>
      </div>
    </article>);
});
export default BookCard;
