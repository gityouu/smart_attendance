import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useSession } from "../../../lib/authClient";
import { getInitials } from "../../../utils/runInitials";
import { useTheme } from "../../../context/theme";
import { useSignOutHook } from "../../../hooks/signOutHook";

export default function TopNav() {
    const { data: session, isPending } = useSession();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);

    const { isDark, toggleDarkMode } = useTheme();

    const dropdownRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Derive host identity & initials dynamically
    const user = session?.user;
    const hostName = user?.name || "Pro Host";
    const hostEmail = user?.email || "";

    const initials = getInitials(hostName, hostEmail);

    // Sign Out Handler
    const {
        signingOut,
        handleSignOut,
    } = useSignOutHook();

    return (
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200/80 dark:border-neutral-800 px-6 py-3">
            <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                {/* Brand & Tier Indicator */}
                <div
                    onClick={() => navigate("/dashboard")}
                    className="flex items-center gap-3 cursor-pointer"
                >
                    <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-blue-600 dark:text-blue-500 text-3xl">
              fingerprint
            </span>
                        <span className="font-headline font-extrabold text-2xl tracking-tight text-neutral-900 dark:text-white">
              Formally
            </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white shadow-xs">
            PRO
          </span>
                </div>

                {/* Network IP Node Chip & Live Broadcast Alert */}
                <div className="hidden md:flex items-center gap-3">
                    {/* Network / IP Node Chip */}
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-xs text-neutral-600 dark:text-neutral-300">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span className="font-mono font-medium">
              Host Node: {window.location.hostname}
            </span>
                        <span className="text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
              Online
            </span>
                    </div>
                </div>

                {/* Host Menu */}
                <div className="flex items-center gap-3" ref={dropdownRef}>
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => setMenuOpen((prev) => !prev)}
                            disabled={isPending}
                            className="flex items-center gap-3 p-1.5 rounded-2xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                        >
                            {/* Avatar / Initials Badge */}
                            {user?.image ? (
                                <img
                                    src={user.image}
                                    alt={hostName}
                                    className="w-9 h-9 rounded-xl object-cover shadow-sm"
                                />
                            ) : (
                                <div className="w-9 h-9 rounded-xl bg-linear-to-br from-blue-600 to-indigo-700 dark:text-white text-black flex items-center justify-center font-bold text-sm shadow-sm">
                                    {isPending ? "..." : initials}
                                </div>
                            )}

                            {/* Name & Email */}
                            <div className="hidden sm:flex flex-col text-left">
                <span className="text-xs font-bold leading-tight text-neutral-900 dark:text-white">
                  {isPending ? "Loading..." : hostName}
                </span>
                                <span className="text-[11px] text-neutral-400 dark:text-neutral-500 leading-tight max-w-40 truncate">
                  {isPending ? "Verifying session" : hostEmail}
                </span>
                            </div>

                            <span
                                className={`material-symbols-outlined text-neutral-400 text-lg transition-transform duration-200 ${
                                    menuOpen ? "rotate-180" : ""
                                }`}
                            >
                keyboard_arrow_down
              </span>
                        </button>

                        {/* Host Menu Dropdown */}
                        {menuOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 p-2 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xl z-50 space-y-1 text-xs animate-in fade-in zoom-in-95 duration-150">
                                <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800 mb-1">
                                    <p className="font-bold text-neutral-900 dark:text-white truncate">
                                        {hostName}
                                    </p>
                                    <p className="text-[10px] text-neutral-400 truncate">
                                        {hostEmail}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => {
                                        setMenuOpen(false);
                                        toast.info("Device Security", {
                                            description:
                                                localStorage.getItem("formally_trusted_host_device") === "true"
                                                    ? "This browser is pinned as a Trusted Host Device."
                                                    : "Standard session mode active.",
                                        });
                                    }}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                  <span className="material-symbols-outlined text-base">
                    manage_accounts
                  </span>
                                    <span>Security &amp; Device Pins</span>
                                </button>

                                <button
                                    type="button"
                                    onClick={toggleDarkMode}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors text-left"
                                >
                  <span className="material-symbols-outlined text-base">
                    {isDark ? "light_mode" : "dark_mode"}
                  </span>
                                    <span>{isDark ? "Light Mode" : "Dark Mode"}</span>
                                </button>

                                <div className="border-t border-neutral-100 dark:border-neutral-800 my-1" />

                                <button
                                    type="button"
                                    onClick={handleSignOut}
                                    disabled={signingOut}
                                    className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors text-left font-bold disabled:opacity-50"
                                >
                  <span className="material-symbols-outlined text-base">
                    logout
                  </span>
                                    <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
