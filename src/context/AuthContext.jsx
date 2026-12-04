"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, } from "react";
import { getCurrentUser, loginWithPassword, registerWithPassword, signOutUser, } from "@/lib/storage";
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
    const [authModalTab, setAuthModalTab] = useState("login");
    useEffect(() => {
        let active = true;
        getCurrentUser().then((loadedUser) => {
            if (active) {
                setUser(loadedUser);
                setLoading(false);
            }
        });
        return () => {
            active = false;
        };
    }, []);
    const openAuthModal = useCallback((tab = "login") => {
        setAuthModalTab(tab);
        setIsAuthModalOpen(true);
    }, []);
    const closeAuthModal = useCallback(() => setIsAuthModalOpen(false), []);
    const login = useCallback(async (username, password) => {
        const result = await loginWithPassword(username, password);
        if (result.success && result.user) {
            setUser(result.user);
        }
        return { success: result.success, message: result.message };
    }, []);
    const register = useCallback(async (username, password) => {
        const result = await registerWithPassword(username, password);
        if (result.success && result.user) {
            setUser(result.user);
        }
        return { success: result.success, message: result.message };
    }, []);
    const signOut = useCallback(async () => {
        await signOutUser();
        setUser(null);
        setIsAuthModalOpen(false);
    }, []);
    const value = useMemo(() => ({
        user,
        loading,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        setAuthModalTab,
        login,
        register,
        signOut,
    }), [
        user,
        loading,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        signOut,
    ]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return ctx;
}
