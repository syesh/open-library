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

  return (
    <section
      aria-labelledby="featured-book-heading"
      className="relative mb-12 overflow-hidden rounded-3xl border border-[#2a3f57]/70 bg-gradient-to-br from-[#0b1929] via-[#152b44] to-[#1e1f33] p-6 text-white shadow-[0_24px_60px_-20px_rgba(11,25,41,0.55)] sm:p-10"
    >
      {/* Ambient Editorial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-amber-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-sky-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:20px_20px] opacity-30"
      />

      <div className="relative flex flex-col-reverse items-center justify-between gap-8 md:flex-row">
        <div className="max-w-2xl space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/30 bg-amber-300/10 px-3.5 py-1 text-xs font-semibold text-amber-200 backdrop-blur-sm">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Featured Classic</span>
            <span aria-hidden="true" className="opacity-40">
              &bull;
            </span>
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{book.readTime}</span>
          </div>

          <h1
            id="featured-book-heading"
            className="font-serif text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl"
          >
            {book.title}
          </h1>

          <p className="font-sans text-sm font-medium text-amber-100/85">
            by <span className="text-white">{book.author}</span>
          </p>

          <p className="mx-auto max-w-xl font-sans text-sm leading-relaxed text-slate-200/90 sm:text-base md:mx-0">
            {book.description}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 md:justify-start">
            <Link
              href={`/read/${book.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 to-amber-200 px-6 py-3 text-xs font-bold text-[#0f1f33] shadow-lg shadow-amber-950/25 transition-all hover:-translate-y-0.5 hover:from-amber-200 hover:to-amber-100"
            >
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              <span>Start Reading Free</span>
            </Link>

            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-pressed={isFav}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-5 py-3 text-xs font-bold backdrop-blur-sm transition-all ${
                isFav
                  ? "border-rose-400/60 bg-rose-500/25 text-rose-100 hover:bg-rose-500/35"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Heart
                className={`h-4 w-4 ${isFav ? "fill-current" : ""}`}
                aria-hidden="true"
              />
              <span>{isFav ? "Saved in Library" : "Save to Library"}</span>
            </button>
          </div>
        </div>

        {/* 3D-Styled Floating Book Cover */}
        <Link
          href={`/read/${book.id}`}
          aria-label={`Read ${book.title}`}
          className="group relative h-56 w-40 shrink-0 overflow-hidden rounded-xl border border-white/25 bg-black/30 shadow-[0_28px_50px_rgba(0,0,0,0.55)] ring-1 ring-amber-200/20 transition-all duration-300 hover:-translate-y-1.5 hover:rotate-1 sm:h-64 sm:w-44"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-3 bg-gradient-to-r from-black/35 via-white/15 to-transparent"
          />
          <BookCover
            src={book.coverUrl}
            bookId={book.id}
            title={book.title}
            author={book.author}
            priority
            className="transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
      </div>
    </section>
  );
}
