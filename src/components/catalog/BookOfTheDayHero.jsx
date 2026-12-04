"use client";
import Link from "next/link";
import { BookOpen, Calendar, Heart, Sparkles } from "lucide-react";
import { useLibrary } from "@/context/LibraryContext";
import BookCover from "@/components/ui/BookCover";
export default function BookOfTheDayHero({ book }) {
    const { isFavorite, toggleFavorite } = useLibrary();
    const isFav = isFavorite(book.id);
    const handleToggleFavorite = () => {
        toggleFavorite({
            book_id: book.id,
            title: book.title,
            author: book.author,
            cover_url: book.coverUrl,
        });
    };
    return (<section aria-labelledby="featured-book-heading" className="relative mb-10 overflow-hidden rounded-2xl border border-[#2a3f54] bg-gradient-to-br from-[#0c1d2e] via-[#16293d] to-[#081524] p-6 text-white shadow-lg sm:p-9">
      {/* Subtle decorative atmospheric glow */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-300/10 blur-3xl"/>
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-sky-400/10 blur-3xl"/>

      <div className="relative flex flex-col-reverse items-center justify-between gap-8 md:flex-row">
        <div className="max-w-2xl space-y-3.5 text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3.5 py-1 text-xs font-semibold text-amber-200">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true"/>
            <span>Book of the Day</span>
            <span aria-hidden="true" className="opacity-40">
              &bull;
            </span>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true"/>
            <span>{book.readTime}</span>
          </div>

          <h1 id="featured-book-heading" className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {book.title}
          </h1>
          <p className="font-sans text-sm font-medium text-sky-200/90">
            by {book.author}
          </p>
          <p className="mx-auto max-w-xl font-sans text-sm leading-relaxed text-slate-200/90 md:mx-0">
            {book.description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
            <Link href={`/read/${book.id}`} className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-xs font-bold text-[var(--color-primary-scholarly)] shadow-md hover:bg-amber-50 transition-colors">
              <BookOpen className="h-4 w-4" aria-hidden="true"/>
              <span>Start Reading</span>
            </Link>

            <button type="button" onClick={handleToggleFavorite} aria-pressed={isFav} className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-bold transition-colors ${isFav
            ? "border-rose-400/60 bg-rose-500/20 text-rose-100 hover:bg-rose-500/30"
            : "border-white/20 bg-white/10 text-white hover:bg-white/20"}`}>
              <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} aria-hidden="true"/>
              <span>{isFav ? "Saved to Library" : "Save to Library"}</span>
            </button>
          </div>
        </div>

        <Link href={`/read/${book.id}`} aria-label={`Read ${book.title}`} className="group relative h-52 w-36 shrink-0 overflow-hidden rounded-lg border border-white/25 bg-black/30 shadow-[0_20px_40px_rgba(0,0,0,0.45)] transition-transform duration-300 hover:-translate-y-1 sm:h-56 sm:w-40">
          <BookCover src={book.coverUrl} bookId={book.id} title={book.title} author={book.author} priority className="transition-transform duration-300 group-hover:scale-105"/>
        </Link>
      </div>
    </section>);
}
