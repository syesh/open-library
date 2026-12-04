"use client";
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BookOpen, BookmarkCheck, CheckCircle2, Heart, LogIn, RotateCcw, Trash2, } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BookCover from "@/components/ui/BookCover";
import ErrorBoundary from "@/components/ui/ErrorBoundary";
import { useAuth } from "@/context/AuthContext";
import { useLibrary } from "@/context/LibraryContext";
import { formatAuthors, getCoverUrl } from "@/lib/bookUtils";
function LibraryContent() {
    const { user, openAuthModal } = useAuth();
    const { favorites, progressMap, loading: libraryLoading, toggleFavorite, setBookFinished, removeProgress, } = useLibrary();
    const [activeTab, setActiveTab] = useState("favorites");
    const [metaState, setMetaState] = useState({ idsKey: "", map: {} });
    const progressBookIds = useMemo(() => Object.keys(progressMap)
        .map(Number)
        .filter((id) => Number.isInteger(id) && id > 0)
        .sort((a, b) => a - b), [progressMap]);
    const progressIdsKey = progressBookIds.join(",");
    // Batch fetch metadata via our server-cached /api/catalog?ids=... endpoint
    useEffect(() => {
        if (!progressIdsKey)
            return;
        const controller = new AbortController();
        fetch(`/api/catalog?ids=${encodeURIComponent(progressIdsKey)}`, {
            signal: controller.signal,
        })
            .then((res) => {
            if (res.ok)
                return res.json();
            return fetch(`https://gutendex.com/books/?ids=${encodeURIComponent(progressIdsKey)}`, {
                signal: controller.signal,
            }).then((r) => {
                if (!r.ok)
                    throw new Error(`HTTP ${r.status}`);
                return r.json();
            });
        })
            .then((data) => {
            const nextMap = {};
            for (const book of data.results || []) {
                nextMap[book.id] = book;
            }
            setMetaState({ idsKey: progressIdsKey, map: nextMap });
        })
            .catch((err) => {
            if (err instanceof DOMException && err.name === "AbortError")
                return;
            console.warn("Failed to batch-load book metadata:", err);
            setMetaState({ idsKey: progressIdsKey, map: {} });
        });
        return () => controller.abort();
    }, [progressIdsKey]);
    const bookMetadataMap = metaState.map;
    const metaLoading = Boolean(progressIdsKey && metaState.idsKey !== progressIdsKey);
    const { readingItems, finishedItems } = useMemo(() => {
        const reading = [];
        const finished = [];
        for (const bookId of progressBookIds) {
            const prog = progressMap[bookId];
            if (!prog)
                continue;
            const meta = bookMetadataMap[bookId];
            const favMatch = favorites.find((f) => f.book_id === bookId);
            const item = {
                bookId,
                title: meta?.title || favMatch?.title || `Book #${bookId}`,
                author: meta
                    ? formatAuthors(meta.authors)
                    : favMatch?.author || "Public Domain Edition",
                coverUrl: meta ? getCoverUrl(meta) : favMatch?.cover_url || "",
                progressPercent: prog.progress_percent || 0,
                updatedAt: prog.updated_at || "",
            };
            if (prog.finished || item.progressPercent >= 95) {
                finished.push(item);
            }
            else {
                reading.push(item);
            }
        }
        reading.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        finished.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
        return { readingItems: reading, finishedItems: finished };
    }, [progressBookIds, progressMap, bookMetadataMap, favorites]);
    const isLoading = libraryLoading || (activeTab !== "favorites" && metaLoading);
    const tabs = [
        { id: "favorites", label: "Favorites", count: favorites.length, icon: Heart },
        {
            id: "reading",
            label: "Currently Reading",
            count: readingItems.length,
            icon: BookOpen,
        },
        {
            id: "finished",
            label: "Finished",
            count: finishedItems.length,
            icon: CheckCircle2,
        },
    ];
    return (<div className="flex min-h-screen flex-col bg-[var(--color-paper)] text-[var(--color-ink)]">
      <Header />

      <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        {/* Page Header + Account Status */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-ink)]">
              My Library
            </h1>
            <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
              {user
            ? `Signed in as @${user.username} — your saved books and reading progress are tracked automatically.`
            : "Guest mode — favorites are saved in this browser. Sign in to track reading progress."}
            </p>
          </div>

          {!user && (<div className="flex items-center gap-2">
              <button type="button" onClick={() => openAuthModal("login")} className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-outline-variant)] bg-white px-4 py-2 text-xs font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-container-low)] transition-colors">
                <LogIn className="h-3.5 w-3.5" aria-hidden="true"/>
                <span>Sign In</span>
              </button>
              <button type="button" onClick={() => openAuthModal("register")} className="rounded-lg bg-[var(--color-primary-scholarly)] px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#0c233c] transition-colors">
                Create Account
              </button>
            </div>)}
        </div>

        {/* Summary Metrics Row */}
        <div className="mb-8 grid grid-cols-3 gap-3 sm:gap-5">
          <div className="rounded-xl border border-[var(--color-outline-variant)]/80 bg-white p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Saved
            </span>
            <p className="mt-1 font-serif text-2xl font-bold text-[var(--color-primary-scholarly)]">
              {favorites.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-outline-variant)]/80 bg-white p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Reading
            </span>
            <p className="mt-1 font-serif text-2xl font-bold text-[var(--color-primary-scholarly)]">
              {readingItems.length}
            </p>
          </div>
          <div className="rounded-xl border border-[var(--color-outline-variant)]/80 bg-white p-4 shadow-2xs">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
              Finished
            </span>
            <p className="mt-1 font-serif text-2xl font-bold text-emerald-700">
              {finishedItems.length}
            </p>
          </div>
        </div>

        {/* Accessible Tablist */}
        <div role="tablist" aria-label="Library shelves" className="mb-8 flex flex-wrap items-center gap-2 border-b border-[var(--color-outline-variant)] pb-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (<button key={tab.id} role="tab" id={`tab-${tab.id}`} aria-selected={selected} aria-controls={`panel-${tab.id}`} type="button" onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${selected
                    ? "bg-[var(--color-primary-container)] text-white shadow-xs"
                    : "text-[var(--color-ink-muted)] hover:bg-gray-100"}`}>
                <Icon className="h-4 w-4" aria-hidden="true"/>
                <span>
                  {tab.label} ({tab.count})
                </span>
              </button>);
        })}
        </div>

        {/* Skeleton Loading State */}
        {isLoading && (<div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (<div key={idx} className="animate-pulse space-y-3 rounded-xl border border-gray-200 bg-white p-4">
                <div className="h-24 rounded-lg bg-gray-200"/>
                <div className="h-4 w-3/4 rounded bg-gray-200"/>
              </div>))}
          </div>)}

        {/* Tab 1: Favorites */}
        {!isLoading && activeTab === "favorites" && (<section role="tabpanel" id="panel-favorites" aria-labelledby="tab-favorites">
            {favorites.length === 0 ? (<div className="my-12 rounded-xl border border-dashed border-[var(--color-outline-soft)] bg-white p-12 text-center">
                <BookmarkCheck className="mx-auto mb-3 h-12 w-12 text-gray-400 opacity-50" aria-hidden="true"/>
                <h2 className="font-serif text-lg font-bold">
                  No Favorites Yet
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-xs text-gray-500">
                  Click the heart icon on any book card to bookmark your
                  favorite public domain classics.
                </p>
                <Link href="/" className="mt-4 inline-block rounded-lg bg-[var(--color-primary-scholarly)] px-4 py-2 text-xs font-bold text-white hover:bg-[#0c233c]">
                  Browse Ebooks
                </Link>
              </div>) : (<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {favorites.map((fav) => (<article key={fav.book_id} className="flex overflow-hidden rounded-xl border border-[var(--color-outline-variant)] bg-white p-4 shadow-2xs transition-all hover:border-[var(--color-outline-soft)] hover:shadow-sm">
                    <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100 shadow-2xs">
                      <BookCover src={fav.cover_url} bookId={fav.book_id} title={fav.title} author={fav.author}/>
                    </div>
                    <div className="ml-4 flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <h3 className="line-clamp-1 font-serif text-sm font-bold text-gray-900">
                          {fav.title}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                          {fav.author}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2">
                        <Link href={`/read/${fav.book_id}`} className="flex-1 rounded-lg bg-[var(--color-primary-container)] py-1.5 text-center text-xs font-bold text-white hover:bg-[#0c233c] transition-colors">
                          Read Ebook
                        </Link>
                        <button type="button" onClick={() => toggleFavorite(fav)} aria-label={`Remove ${fav.title} from favorites`} className="rounded-lg border border-gray-200 p-1.5 text-gray-400 hover:border-red-200 hover:text-red-600 transition-colors">
                          <Trash2 className="h-4 w-4" aria-hidden="true"/>
                        </button>
                      </div>
                    </div>
                  </article>))}
              </div>)}
          </section>)}

        {/* Tab 2: Currently Reading */}
        {!isLoading && activeTab === "reading" && (<section role="tabpanel" id="panel-reading" aria-labelledby="tab-reading">
            {readingItems.length === 0 ? (<div className="my-12 rounded-xl border border-dashed border-[var(--color-outline-soft)] bg-white p-12 text-center">
                <BookOpen className="mx-auto mb-3 h-12 w-12 text-gray-400 opacity-50" aria-hidden="true"/>
                <h2 className="font-serif text-lg font-bold">
                  No Active Books
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-xs text-gray-500">
                  Open any book from the catalog to start reading. Your progress
                  updates automatically as you read.
                </p>
                <Link href="/" className="mt-4 inline-block rounded-lg bg-[var(--color-primary-scholarly)] px-4 py-2 text-xs font-bold text-white hover:bg-[#0c233c]">
                  Explore Catalog
                </Link>
              </div>) : (<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {readingItems.map((item) => (<article key={item.bookId} className="flex overflow-hidden rounded-xl border border-[var(--color-outline-variant)] bg-white p-4 shadow-2xs transition-all hover:border-[var(--color-outline-soft)] hover:shadow-sm">
                    <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100 shadow-2xs">
                      <BookCover src={item.coverUrl} bookId={item.bookId} title={item.title} author={item.author}/>
                    </div>
                    <div className="ml-4 flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <h3 className="line-clamp-1 font-serif text-sm font-bold text-gray-900">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                          {item.author}
                        </p>
                      </div>

                      <div className="mt-3">
                        <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-gray-600">
                          <span>Progress</span>
                          <span>{Math.round(item.progressPercent)}%</span>
                        </div>
                        <div role="progressbar" aria-valuenow={Math.round(item.progressPercent)} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.title} reading progress`} className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                          <div className="h-full bg-[var(--color-primary-container)] transition-all" style={{ width: `${item.progressPercent}%` }}/>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5">
                        <Link href={`/read/${item.bookId}`} className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-[var(--color-paper-container)] py-1.5 text-xs font-bold text-[var(--color-primary-scholarly)] hover:bg-[var(--color-primary-container)] hover:text-white transition-colors">
                          <BookOpen className="h-3.5 w-3.5" aria-hidden="true"/>
                          <span>Resume</span>
                        </Link>
                        <button type="button" onClick={() => setBookFinished(item.bookId, true)} aria-label={`Mark ${item.title} as finished`} className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:border-emerald-300 hover:text-emerald-600 transition-colors">
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true"/>
                        </button>
                        <button type="button" onClick={() => removeProgress(item.bookId)} aria-label={`Remove ${item.title} from reading list`} className="rounded-lg border border-gray-200 p-1.5 text-gray-400 hover:border-red-200 hover:text-red-600 transition-colors">
                          <Trash2 className="h-4 w-4" aria-hidden="true"/>
                        </button>
                      </div>
                    </div>
                  </article>))}
              </div>)}
          </section>)}

        {/* Tab 3: Finished Books */}
        {!isLoading && activeTab === "finished" && (<section role="tabpanel" id="panel-finished" aria-labelledby="tab-finished">
            {finishedItems.length === 0 ? (<div className="my-12 rounded-xl border border-dashed border-[var(--color-outline-soft)] bg-white p-12 text-center">
                <CheckCircle2 className="mx-auto mb-3 h-12 w-12 text-gray-400 opacity-50" aria-hidden="true"/>
                <h2 className="font-serif text-lg font-bold">
                  No Completed Ebooks
                </h2>
                <p className="mx-auto mt-1 max-w-sm text-xs text-gray-500">
                  Click &ldquo;Mark Done&rdquo; on any book card or &ldquo;Mark
                  Finished&rdquo; in the reader to add books here.
                </p>
              </div>) : (<div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {finishedItems.map((item) => (<article key={item.bookId} className="flex overflow-hidden rounded-xl border border-[var(--color-outline-variant)] bg-white p-4 shadow-2xs">
                    <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-md bg-gray-100 shadow-2xs">
                      <BookCover src={item.coverUrl} bookId={item.bookId} title={item.title} author={item.author}/>
                    </div>
                    <div className="ml-4 flex min-w-0 flex-1 flex-col justify-between">
                      <div>
                        <div className="mb-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true"/>
                          <span>Finished</span>
                        </div>
                        <h3 className="line-clamp-1 font-serif text-sm font-bold text-gray-900">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-gray-500">
                          {item.author}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center gap-1.5">
                        <Link href={`/read/${item.bookId}`} className="flex-1 rounded-lg border border-gray-200 py-1.5 text-center text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors">
                          Re-read
                        </Link>
                        <button type="button" onClick={() => setBookFinished(item.bookId, false)} aria-label={`Move ${item.title} back to currently reading`} className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-gray-100 transition-colors">
                          <RotateCcw className="h-4 w-4" aria-hidden="true"/>
                        </button>
                        <button type="button" onClick={() => removeProgress(item.bookId)} aria-label={`Remove ${item.title} from finished list`} className="rounded-lg border border-gray-200 p-1.5 text-gray-400 hover:border-red-200 hover:text-red-600 transition-colors">
                          <Trash2 className="h-4 w-4" aria-hidden="true"/>
                        </button>
                      </div>
                    </div>
                  </article>))}
              </div>)}
          </section>)}
      </main>

      <Footer />
    </div>);
}
export default function LibraryPage() {
    return (<ErrorBoundary fallbackTitle="Library Error">
      <Suspense fallback={<div className="p-8 text-center font-sans text-sm text-gray-500">
            Loading library...
          </div>}>
        <LibraryContent />
      </Suspense>
    </ErrorBoundary>);
}
