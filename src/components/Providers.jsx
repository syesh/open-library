"use client";
import { ToastProvider } from "@/context/ToastContext";
import { AuthProvider } from "@/context/AuthContext";
import { LibraryProvider } from "@/context/LibraryContext";
import { ReaderSettingsProvider } from "@/context/ReaderSettingsContext";
import AuthModal from "@/components/AuthModal";
import ToastContainer from "@/components/ui/ToastContainer";
export default function Providers({ children }) {
    return (<ToastProvider>
      <AuthProvider>
        <LibraryProvider>
          <ReaderSettingsProvider>
            {children}
            <AuthModal />
            <ToastContainer />
          </ReaderSettingsProvider>
        </LibraryProvider>
      </AuthProvider>
    </ToastProvider>);
}
