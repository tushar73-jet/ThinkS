"use client";

import { useEffect } from "react";
import { useUser } from "@clerk/nextjs";

export default function ThemeProvider({ children }) {
    const { user, isLoaded } = useUser();

    useEffect(() => {
        if (isLoaded && user) {
            const prefs = user.unsafeMetadata?.preferences || {};
            const isDark = prefs.darkMode ?? false;
            const isReducedMotion = prefs.reducedMotion ?? false;

            // Apply Dark Mode
            if (isDark) {
                document.documentElement.classList.add("dark");
            } else {
                document.documentElement.classList.remove("dark");
            }

            // Apply Reduced Motion
            if (isReducedMotion) {
                document.documentElement.classList.add("reduce-motion");
            } else {
                document.documentElement.classList.remove("reduce-motion");
            }
        }
    }, [isLoaded, user?.unsafeMetadata]);

    return <>{children}</>;
}
