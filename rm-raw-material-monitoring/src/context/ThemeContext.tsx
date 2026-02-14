import React, { createContext, useContext, useEffect, useState } from 'react';

export type UserRole = 'store' | 'engineer' | 'manager';
export type VisualTheme = 'light' | 'dark' | 'high-contrast';

interface ThemeContextType {
    role: UserRole;
    setRole: (role: UserRole) => void;
    theme: VisualTheme;
    setTheme: (theme: VisualTheme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [role, setRole] = useState<UserRole>(() => {
        return (localStorage.getItem('rm-theme-role') as UserRole) || 'manager';
    });

    const [theme, setTheme] = useState<VisualTheme>(() => {
        return (localStorage.getItem('rm-visual-theme') as VisualTheme) || 'light';
    });

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', role);
        localStorage.setItem('rm-theme-role', role);
    }, [role]);

    useEffect(() => {
        document.documentElement.setAttribute('data-theme-mode', theme);
        // Also apply 'dark' class for standard tailwind dark mode if needed
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
        localStorage.setItem('rm-visual-theme', theme);
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ role, setRole, theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
