"use client";
import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, } from "react";
import { DEFAULT_READER_SETTINGS, getStoredSettings, LOCAL_STORAGE_KEY, saveStoredSettings, } from "@/lib/storage";
const ReaderSettingsContext = createContext(null);
const listeners = new Set();
let cachedRawSettings = null;
let cachedParsedSettings = DEFAULT_READER_SETTINGS;
function emitSettingsChange() {
    for (const listener of listeners) {
        listener();
    }
}
function subscribeSettings(callback) {
    listeners.add(callback);
    const handleStorage = (e) => {
        if (e.key === LOCAL_STORAGE_KEY) {
            callback();
        }
    };
    window.addEventListener("storage", handleStorage);
    return () => {
        listeners.delete(callback);
        window.removeEventListener("storage", handleStorage);
    };
}
function getClientSettingsSnapshot() {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw !== cachedRawSettings) {
        cachedRawSettings = raw;
        cachedParsedSettings = getStoredSettings();
    }
    return cachedParsedSettings;
}
function getServerSettingsSnapshot() {
    return DEFAULT_READER_SETTINGS;
}
const subscribeNoop = () => () => { };
const getClientHydrated = () => true;
const getServerHydrated = () => false;
export function ReaderSettingsProvider({ children }) {
    const settings = useSyncExternalStore(subscribeSettings, getClientSettingsSnapshot, getServerSettingsSnapshot);
    const hydrated = useSyncExternalStore(subscribeNoop, getClientHydrated, getServerHydrated);
    const updateSettings = useCallback((updater) => {
        const current = getStoredSettings();
        saveStoredSettings(updater(current));
        cachedRawSettings = null;
        emitSettingsChange();
    }, []);
    const setTheme = useCallback((theme) => updateSettings((prev) => ({ ...prev, theme })), [updateSettings]);
    const setFontFamily = useCallback((fontFamily) => updateSettings((prev) => ({ ...prev, fontFamily })), [updateSettings]);
    const adjustFontSize = useCallback((delta) => updateSettings((prev) => ({
        ...prev,
        fontSize: Math.min(24, Math.max(14, prev.fontSize + delta)),
    })), [updateSettings]);
    const adjustLineHeight = useCallback((delta) => updateSettings((prev) => ({
        ...prev,
        lineHeight: Math.min(2.2, Math.max(1.4, Math.round((prev.lineHeight + delta) * 10) / 10)),
    })), [updateSettings]);
    const setFlowMode = useCallback((flowMode, markChosen = true) => updateSettings((prev) => ({
        ...prev,
        flowMode,
        hasChosenFlowMode: markChosen ? true : prev.hasChosenFlowMode,
    })), [updateSettings]);
    const resetSettings = useCallback(() => {
        saveStoredSettings({ ...DEFAULT_READER_SETTINGS, hasChosenFlowMode: true });
        cachedRawSettings = null;
        emitSettingsChange();
    }, []);
    const value = useMemo(() => ({
        settings,
        hydrated,
        setTheme,
        setFontFamily,
        adjustFontSize,
        adjustLineHeight,
        setFlowMode,
        resetSettings,
    }), [
        settings,
        hydrated,
        setTheme,
        setFontFamily,
        adjustFontSize,
        adjustLineHeight,
        setFlowMode,
        resetSettings,
    ]);
    return (<ReaderSettingsContext.Provider value={value}>
      {children}
    </ReaderSettingsContext.Provider>);
}
export function useReaderSettings() {
    const ctx = useContext(ReaderSettingsContext);
    if (!ctx) {
        throw new Error("useReaderSettings must be used within a ReaderSettingsProvider");
    }
    return ctx;
}
