"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import ePub from "epubjs";
import { isValidBookId } from "@/lib/bookUtils";
function getFontCss(fontFamily) {
    if (fontFamily === "sans")
        return "system-ui, -apple-system, sans-serif";
    if (fontFamily === "mono")
        return "ui-monospace, SFMono-Regular, monospace";
    return "'Iowan Old Style', Georgia, Cambria, serif";
}
function applyRenditionStyles(rendition, settings) {
    const fontCss = getFontCss(settings.fontFamily);
    const clampedFontSize = Math.min(24, Math.max(14, settings.fontSize));
    const clampedLineHeight = Math.min(2.2, Math.max(1.4, settings.lineHeight));
    const isScrolled = settings.flowMode === "scrolled";
    const sharedBody = {
        "line-height": `${clampedLineHeight} !important`,
        padding: "28px 32px !important",
        margin: "0 auto !important",
        "max-width": "680px !important",
        "overflow-wrap": "break-word !important",
        "overflow-y": isScrolled ? "visible !important" : "hidden !important",
        height: isScrolled ? "auto !important" : "100% !important",
    };
    const sharedParagraph = {
        "line-height": `${clampedLineHeight} !important`,
        "margin-bottom": "1.25em !important",
    };
    rendition.themes.font(fontCss);
    rendition.themes.fontSize(`${clampedFontSize}px`);
    rendition.themes.register("light", {
        body: {
            ...sharedBody,
            background: "#FAF9F6 !important",
            color: "#1A1C1A !important",
        },
        p: sharedParagraph,
        a: { color: "#1A2B3C !important" },
    });
    rendition.themes.register("sepia", {
        body: {
            ...sharedBody,
            background: "#F4ECD8 !important",
            color: "#5B4636 !important",
        },
        p: sharedParagraph,
        a: { color: "#4A3623 !important" },
    });
    rendition.themes.register("dark", {
        body: {
            ...sharedBody,
            background: "#141619 !important",
            color: "#E4E6EB !important",
        },
        p: sharedParagraph,
        a: { color: "#93C5FD !important" },
    });
    rendition.themes.select(settings.theme);
}
export function useEpubReader({ bookId, viewerRef, settings, initialCfi, isFinished, onProgressChange, }) {
    const bookRef = useRef(null);
    const renditionRef = useRef(null);
    const epubCacheRef = useRef(null);
    const currentCfiRef = useRef(initialCfi ?? null);
    const [prevBookId, setPrevBookId] = useState(bookId);
    const [bookMeta, setBookMeta] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [progressPercent, setProgressPercent] = useState(0);
    const [chapterTitle, setChapterTitle] = useState("");
    const [currentHref, setCurrentHref] = useState("");
    const [toc, setToc] = useState([]);
    const [rawFinishedPrompt, setRawFinishedPrompt] = useState(false);
    if (bookId !== prevBookId) {
        setPrevBookId(bookId);
        setBookMeta(null);
        setLoading(true);
        setError(null);
        setProgressPercent(0);
        setChapterTitle("");
        setCurrentHref("");
        setToc([]);
        setRawFinishedPrompt(false);
    }
    const settingsRef = useRef(settings);
    const isFinishedRef = useRef(isFinished);
    const promptDismissedRef = useRef(false);
    const onProgressChangeRef = useRef(onProgressChange);
    const saveTimerRef = useRef(null);
    useEffect(() => {
        settingsRef.current = settings;
    }, [settings]);
    useEffect(() => {
        isFinishedRef.current = isFinished;
    }, [isFinished]);
    useEffect(() => {
        onProgressChangeRef.current = onProgressChange;
    }, [onProgressChange]);
    useEffect(() => {
        promptDismissedRef.current = false;
        currentCfiRef.current = initialCfi ?? null;
    }, [bookId, initialCfi]);
    const validBookId = isValidBookId(bookId);
    // 1. Fetch cached book metadata in parallel with EPUB loading (no waterfall!)
    useEffect(() => {
        if (!validBookId)
            return;
        const controller = new AbortController();
        fetch(`/api/catalog?id=${bookId}`, { signal: controller.signal })
            .then((res) => (res.ok ? res.json() : fetch(`https://gutendex.com/books/${bookId}`, { signal: controller.signal }).then((r) => (r.ok ? r.json() : null))))
            .then((data) => {
            if (data)
                setBookMeta(data);
        })
            .catch(() => {
            // Non-fatal: EPUB still loads directly via bookId
        });
        return () => controller.abort();
    }, [bookId, validBookId]);
    // 2. Live visual style updates without tearing down rendition
    useEffect(() => {
        if (renditionRef.current) {
            applyRenditionStyles(renditionRef.current, settings);
        }
    }, [
        settings.theme,
        settings.fontFamily,
        settings.fontSize,
        settings.lineHeight,
        settings,
    ]);
    // 3. Load & render EPUB immediately by bookId (starts in parallel with metadata!)
    useEffect(() => {
        if (!validBookId || !viewerRef.current)
            return;
        let active = true;
        const fetchController = new AbortController();
        let locationsTimer = null;
        async function initReader() {
            try {
                setLoading(true);
                setError(null);
                viewerRef.current?.replaceChildren();
                let arrayBuffer;
                if (epubCacheRef.current && epubCacheRef.current.bookId === bookId) {
                    arrayBuffer = epubCacheRef.current.buffer.slice(0);
                }
                else {
                    const res = await fetch(`/api/proxy-epub?bookId=${bookId}`, {
                        signal: fetchController.signal,
                    });
                    if (!res.ok) {
                        throw new Error(`Could not download EPUB file (HTTP ${res.status}).`);
                    }
                    const fetched = await res.arrayBuffer();
                    if (!active)
                        return;
                    epubCacheRef.current = { bookId, buffer: fetched.slice(0) };
                    arrayBuffer = fetched;
                }
                if (!active || !viewerRef.current)
                    return;
                const book = ePub(arrayBuffer);
                bookRef.current = book;
                const isScrolled = settingsRef.current.flowMode === "scrolled";
                const rendition = book.renderTo(viewerRef.current, {
                    width: "100%",
                    height: "100%",
                    spread: "none",
                    flow: isScrolled ? "scrolled-doc" : "paginated",
                    manager: isScrolled ? "continuous" : "default",
                    allowScriptedContent: false,
                });
                renditionRef.current = rendition;
                rendition.hooks.content.register((contents) => {
                    const doc = contents?.document;
                    if (!doc)
                        return;
                    const style = doc.createElement("style");
                    style.textContent = isScrolled
                        ? "html, body { overflow-y: visible !important; height: auto !important; -webkit-overflow-scrolling: touch !important; }"
                        : "html, body { overflow: hidden !important; }";
                    doc.head.appendChild(style);
                });
                applyRenditionStyles(rendition, settingsRef.current);
                const startLocation = currentCfiRef.current || undefined;
                await rendition.display(startLocation);
                if (!active)
                    return;
                setLoading(false);
                // Defer CPU-heavy location indexing so first text paint is instant
                locationsTimer = setTimeout(() => {
                    book.ready
                        .then(() => book.locations.generate(1000))
                        .then(() => {
                        if (!active || !renditionRef.current)
                            return;
                        const loc = renditionRef.current.currentLocation();
                        if (loc?.start?.cfi) {
                            const pct = Math.round(book.locations.percentageFromCfi(loc.start.cfi) * 100);
                            setProgressPercent(pct);
                        }
                    })
                        .catch(() => {
                        // Non-fatal
                    });
                }, 300);
                book.loaded.navigation
                    .then((nav) => {
                    if (active && nav?.toc) {
                        setToc(nav.toc);
                    }
                })
                    .catch(() => {
                    // Ignore missing TOC
                });
                rendition.on("relocated", (location) => {
                    if (!active)
                        return;
                    const cfi = location?.start?.cfi;
                    if (!cfi)
                        return;
                    let pct = 0;
                    if (book.locations && book.locations.length() > 0) {
                        pct = Math.round(book.locations.percentageFromCfi(cfi) * 100);
                    }
                    else {
                        pct = Math.round((location?.start?.percentage || 0) * 100);
                    }
                    currentCfiRef.current = cfi;
                    setProgressPercent(pct);
                    if (saveTimerRef.current) {
                        clearTimeout(saveTimerRef.current);
                    }
                    saveTimerRef.current = setTimeout(() => {
                        onProgressChangeRef.current(cfi, pct);
                    }, 500);
                    if (pct >= 90 && !isFinishedRef.current && !promptDismissedRef.current) {
                        setRawFinishedPrompt(true);
                    }
                    if (location?.start?.href) {
                        setCurrentHref(location.start.href);
                        const chapter = book.navigation?.get(location.start.href);
                        if (chapter?.label) {
                            setChapterTitle(chapter.label.trim());
                        }
                    }
                });
            }
            catch (err) {
                if (err instanceof DOMException && err.name === "AbortError")
                    return;
                if (active) {
                    setError(err instanceof Error ? err.message : "Failed to render ebook.");
                    setLoading(false);
                }
            }
        }
        initReader();
        return () => {
            active = false;
            fetchController.abort();
            if (locationsTimer)
                clearTimeout(locationsTimer);
            if (saveTimerRef.current)
                clearTimeout(saveTimerRef.current);
            try {
                renditionRef.current?.destroy();
                bookRef.current?.destroy();
            }
            catch {
                // Ignore teardown errors
            }
            renditionRef.current = null;
            bookRef.current = null;
        };
    }, [bookId, validBookId, settings.flowMode, viewerRef]);
    // 4. Debounced resize
    useEffect(() => {
        let resizeTimer = null;
        const handleResize = () => {
            if (resizeTimer)
                clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const rendition = renditionRef.current;
                if (!rendition)
                    return;
                const loc = rendition.currentLocation();
                const savedCfi = loc?.start?.cfi;
                rendition.resize();
                if (savedCfi) {
                    rendition.display(savedCfi);
                }
            }, 250);
        };
        window.addEventListener("resize", handleResize);
        window.addEventListener("orientationchange", handleResize);
        return () => {
            if (resizeTimer)
                clearTimeout(resizeTimer);
            window.removeEventListener("resize", handleResize);
            window.removeEventListener("orientationchange", handleResize);
        };
    }, []);
    const goNext = useCallback(() => {
        renditionRef.current?.next();
    }, []);
    const goPrev = useCallback(() => {
        renditionRef.current?.prev();
    }, []);
    const goToHref = useCallback((href) => {
        if (renditionRef.current && href) {
            renditionRef.current.display(href);
        }
    }, []);
    const dismissFinishedPrompt = useCallback(() => {
        promptDismissedRef.current = true;
        setRawFinishedPrompt(false);
    }, []);
    return {
        bookMeta,
        loading: validBookId ? loading : false,
        error: validBookId ? error : "Invalid book identifier.",
        progressPercent,
        chapterTitle,
        currentHref,
        toc,
        showFinishedPrompt: rawFinishedPrompt && !isFinished,
        dismissFinishedPrompt,
        goNext,
        goPrev,
        goToHref,
    };
}
