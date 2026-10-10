import React from 'react';
import { SavePresetModalProps } from "../../../../types/dashboard";
import { useSavePresetForm } from "../../../../hooks/presetHooks";

export default function SavePresetModal({ isOpen, onClose, onSave }: SavePresetModalProps) {
    const {
        label,
        setLabel,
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
        coords,
        locating,
        saving,
        handleCaptureLocation,
        handleSubmit
    } = useSavePresetForm({ onClose, onSave });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl p-6 shadow-2xl space-y-5 animate-in fade-in zoom-in-95">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-lg font-headline font-extrabold text-neutral-900 dark:text-white">
                            Save Session Preset
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Configure reusable parameters for 1-click lecture launches
                        </p>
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
                    {/* Preset Label */}
                    <div className="space-y-1.5">
                        <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            Preset Label
                        </label>
                        <input
                            type="text"
                            required
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            placeholder="e.g., Room 204 - Operating Systems"
                            className="w-full h-11 px-3.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
                        />
                    </div>

                    {/* Audience & Duration */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                                Mode
                            </label>
                            <select
                                value={audience}
                                onChange={(e) => setAudience(e.target.value as 'school' | 'corporate')}
                                className="w-full h-11 px-3 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
                            >
                                <option value="school">School / Lecture</option>
                                <option value="corporate">Corporate / Event</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="block text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                                Window (Minutes)
                            </label>
                            <input
                                type="number"
                                min={1}
                                max={240}
                                value={durationMinutes}
                                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                                className="w-full h-11 px-3.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-600 dark:text-white"
                            />
                        </div>
                    </div>

                    {/* GPS Geofencing Section */}
                    <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-800 space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-blue-600 text-lg">location_on</span>
                                <span className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Lock Classroom GPS Geofence
                </span>
                            </div>
                            <input
                                type="checkbox"
                                checked={gpsEnabled}
                                onChange={(e) => setGpsEnabled(e.target.checked)}
                                className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                            />
                        </div>

                        {gpsEnabled && (
                            <div className="space-y-3 pt-1">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="text-[11px] font-mono text-neutral-500 dark:text-neutral-400">
                                        {coords
                                            ? `Lat: ${coords.lat}, Lng: ${coords.long}`
                                            : 'Coordinates not locked yet'}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCaptureLocation}
                                        disabled={locating}
                                        className="px-3 py-1.5 rounded-lg bg-blue-600/10 text-blue-600 dark:text-blue-400 hover:bg-blue-600/20 text-xs font-bold flex items-center gap-1.5 transition-colors"
                                    >
                                        <span className="material-symbols-outlined text-sm">my_location</span>
                                        <span>{locating ? 'Locating...' : coords ? 'Re-lock GPS' : 'Lock Current GPS'}</span>
                                    </button>
                                </div>

                                <div className="space-y-1">
                                    <div className="flex justify-between text-[11px] font-bold text-neutral-500">
                                        <span>Geofence Radius</span>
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
                            </div>
                        )}
                    </div>

                    {/* Strict Device Anti-Proxy Toggle */}
                    <label className="flex items-center justify-between p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200/70 dark:border-neutral-800 cursor-pointer">
                        <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-emerald-600 text-lg">security</span>
                            <div>
                                <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                                    Strict Hardware Anti-Proxy
                                </p>
                                <p className="text-[11px] text-neutral-400">
                                    Block multiple check-ins from the same physical device
                                </p>
                            </div>
                        </div>
                        <input
                            type="checkbox"
                            checked={strictDeviceId}
                            onChange={(e) => setStrictDeviceId(e.target.checked)}
                            className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                        />
                    </label>

                    {/* Submit */}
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
                            disabled={saving}
                            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-sm disabled:opacity-50 flex items-center gap-1.5"
                        >
                            {saving ? 'Saving...' : 'Save Preset'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
