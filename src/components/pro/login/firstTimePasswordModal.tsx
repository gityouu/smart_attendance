import React from 'react';
import { useFirstTimeLoginHook, Props } from "../../../hooks/dashboardHooks";

export default function FirstTimePasswordModal({ isOpen, onSuccess }: Props) {

    const {
        newPassword,
        setNewPassword,
        loading,
        confirmPassword,
        setConfirmPassword,
        handleSubmit,
    } = useFirstTimeLoginHook({ isOpen, onSuccess });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
                <div className="space-y-1">
                    <div className="inline-flex p-2 bg-blue-50 dark:bg-blue-950/40 text-blue-600 rounded-lg mb-2">
                        <span className="material-symbols-outlined">lock_reset</span>
                    </div>
                    <h2 className="text-xl font-headline font-bold text-neutral-900 dark:text-white">
                        Set Your Permanent Password
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        You logged in with a temporary setup password. Please choose a strong password to secure your Pro host workspace.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            New Password
                        </label>
                        <input
                            type="password"
                            required
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full h-11 px-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••••••"
                            className="w-full h-11 px-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        {loading ? (
                            <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                            <span>Save & Continue to Dashboard</span>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}
