import React from 'react';
import { InstantSessionModalProps } from "../../../../types/dashboard";
import { useHandleSubmit } from "../../../../hooks/dashboardHooks";

const DURATION_OPTIONS = [10, 15, 30, 60];

export default function InstantSessionModal({ isOpen, onClose, onLaunch }: InstantSessionModalProps) {

    const {
        name,
        setName,
        audience,
        setAudience,
        durationMinutes,
        setDurationMinutes,
        gpsEnabled,
        setGpsEnabled,
        radiusMeters,
        setRadiusMeters,
        strictDeviceId,
        setStrictDeviceId,
        launching,
        handleSubmit,
    } = useHandleSubmit({ onLaunch, onClose });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="w-full max-w-md bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
        <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-blue-600/10 text-blue-600 flex items-center justify-center">
        <span className="material-symbols-outlined">sensors</span>
        </div>
        <div>
        <h3 className="text-base font-headline font-extrabold text-neutral-900 dark:text-white">
            Start Instant Pro Session
    </h3>
    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
        Live roll call &amp; anti-proxy monitoring enabled
    </p>
    </div>
    </div>
    <button
    type="button"
    onClick={onClose}
    className="p-1.5 rounded-lg text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
    >
    <span className="material-symbols-outlined text-lg">close</span>
        </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
        {/* Optional Label */}
        <div className="space-y-1.5">
    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
        Session Name <span className="text-neutral-400 font-normal">(Optional)</span>
        </label>
        <input
    type="text"
    value={name}
    onChange={(e) => setName(e.target.value)}
    placeholder="e.g., CS 301 Guest Lecture"
    className="w-full h-11 px-3.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
        />
        </div>

    {/* Mode Selector */}
    <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl">
    <button
        type="button"
    onClick={() => setAudience('school')}
    className={`py-2 rounded-lg text-xs font-bold transition-all ${
        audience === 'school'
            ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-xs'
            : 'text-neutral-500'
    }`}
>
    School Mode
    </button>
    <button
    type="button"
    onClick={() => setAudience('corporate')}
    className={`py-2 rounded-lg text-xs font-bold transition-all ${
        audience === 'corporate'
            ? 'bg-white dark:bg-neutral-900 text-blue-600 shadow-xs'
            : 'text-neutral-500'
    }`}
>
    Corporate Mode
    </button>
    </div>

    {/* Duration Pills */}
    <div className="space-y-1.5">
    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
        Check-In Window
    </label>
    <div className="grid grid-cols-4 gap-2">
        {DURATION_OPTIONS.map((mins) => (
                <button
                    key={mins}
            type="button"
            onClick={() => setDurationMinutes(mins)}
    className={`py-2 rounded-xl text-xs font-bold border transition-all ${
        durationMinutes === mins
            ? 'border-blue-600 bg-blue-600/10 text-blue-600 dark:text-blue-400'
            : 'border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400'
    }`}
>
    {mins}m
    </button>
))}
    </div>
    </div>

    {/* GPS Geofence Toggle & Radius */}
    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-800 space-y-3">
    <label className="flex items-center justify-between cursor-pointer">
    <div className="flex items-center gap-2">
    <span className="material-symbols-outlined text-blue-600 text-lg">my_location</span>
    <div>
    <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
        Auto-Lock Current GPS Geofence
    </p>
    <p className="text-[11px] text-neutral-400">
        Captures your location on launch
    </p>
    </div>
    </div>
    <input
    type="checkbox"
    checked={gpsEnabled}
    onChange={(e) => setGpsEnabled(e.target.checked)}
    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
        />
        </label>

    {gpsEnabled && (
        <div className="space-y-1 pt-1">
        <div className="flex justify-between text-[11px] font-bold text-neutral-500">
            <span>Allowed Radius</span>
    <span className="text-blue-600 dark:text-blue-400">{radiusMeters}m</span>
    </div>
    <input
        type="range"
        min={15}
        max={100}
        step={5}
        value={radiusMeters}
        onChange={(e) => setRadiusMeters(Number(e.target.value))}
        className="w-full accent-blue-600"
            />
            </div>
    )}
    </div>

    {/* Strict Anti-Proxy */}
    <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-800 cursor-pointer">
    <div className="flex items-center gap-2">
    <span className="material-symbols-outlined text-emerald-600 text-lg">security</span>
        <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
        Strict Hardware Anti-Proxy
    </span>
    </div>
    <input
    type="checkbox"
    checked={strictDeviceId}
    onChange={(e) => setStrictDeviceId(e.target.checked)}
    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
        />
        </label>

    {/* Actions */}
    <div className="flex justify-end gap-2 pt-2">
    <button
        type="button"
    onClick={onClose}
    className="px-4 py-2.5 rounded-xl text-xs font-bold text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-800"
        >
        Cancel
        </button>
        <button
    type="submit"
    disabled={launching}
    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm disabled:opacity-50 flex items-center gap-2"
        >
        {launching ? (
                <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Starting...</span>
            </>
) : (
        <>
            <span className="material-symbols-outlined text-sm">sensors</span>
            <span>Go Live Now</span>
    </>
)}
    </button>
    </div>
    </form>
    </div>
    </div>
);
}
