import { useEffect, useState } from "react";
import { Moon, Sun, Zap } from "lucide-react";
import FileUpload from "./components/FileUpload";
import FileList from "./components/FileList";

import { Toaster } from "react-hot-toast";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const stored = window.localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <div className="min-h-screen bg-white dark:bg-neutral-950">
      <Toaster
        toastOptions={{
          style: {
            background: theme === "dark" ? "#171717" : "#ffffff",
            color: theme === "dark" ? "#e5e5e5" : "#171717",
            border: `1px solid ${theme === "dark" ? "#262626" : "#e5e5e5"}`,
            fontSize: "0.875rem",
          },
          success: {
            iconTheme: {
              primary: "#34d399",
              secondary: theme === "dark" ? "#171717" : "#ffffff",
            },
          },
          error: {
            iconTheme: {
              primary: "#f87171",
              secondary: theme === "dark" ? "#171717" : "#ffffff",
            },
          },
        }}
      />

      {/* Top nav */}
      <header className="border-b border-neutral-200 bg-white/80 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-500">
              <Zap fill="current" className="w-4 h-4"/>
            </div>
            <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
              Advance Upload Manager
            </span>
          </div>

          <button
            onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-neutral-200 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-700 dark:border-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-neutral-200"
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Page content */}
      <main className="mx-auto max-w-6xl space-y-10 px-6 py-8 sm:px-8">
        <FileUpload />
        <FileList />
      </main>
    </div>
  );
}
