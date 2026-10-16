import React, { useState, useEffect } from "react";
import SavePresetModal from "./supportModals/savePresetModal";
import InstantSessionModal from "./supportModals/instantSessionModal";
import { usePresetInfo } from "../../../hooks/presetHooks";
import { useInstantLaunch } from "../../../hooks/dashboardHooks";

export default function ActionArea() {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showAllPresets, setShowAllPresets] = useState(false);
    const [isInstantModalOpen, setIsInstantModalOpen] = useState(false);

    const {
        loading,
        presets,
        launchingPresetId,
        loadPresets,
        handleSavePreset,
        handleDeletePreset,
        handleLaunchPreset
    } = usePresetInfo();

    const {
        handleLaunchInstant
    } = useInstantLaunch();

    useEffect(() => {
        loadPresets();
    }, []);

    // Show only the first 2 presets unless expanded
    const visiblePresets = showAllPresets ? presets : presets.slice(0, 2);
    const hiddenCount = Math.max(0, presets.length - 2);

    return (
        <section className="space-y-4">
            <SavePresetModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSavePreset}
            />

            <InstantSessionModal
                isOpen={isInstantModalOpen}
                onClose={() => setIsInstantModalOpen(false)}
                onLaunch={handleLaunchInstant}
            />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-extrabold font-headline tracking-tight text-neutral-900 dark:text-white">
                        Quick Session Launcher
                    </h2>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                        1-click launch from saved templates or start an immediate unconfigured session
                    </p>
                </div>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                    {/* Expand / Collapse Toggle when more than 2 presets exist */}
                    {presets.length > 2 && (
                        <button
                            type="button"
                            onClick={() => setShowAllPresets((prev) => !prev)}
                            className="px-4 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200/80 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 text-xs font-bold transition-colors flex items-center gap-1.5"
                        >
              <span>
                {showAllPresets ? "Show Less" : `View All (${presets.length})`}
              </span>
                            <span className="material-symbols-outlined text-base">
                {showAllPresets ? "expand_less" : "expand_more"}
              </span>
                        </button>
                    )}

                    {/* Start Instant Session Primary Action */}
                    <button
                        type="button"
                        onClick={() => setIsInstantModalOpen(true)}
                        className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-xs font-bold transition-all shadow-md flex items-center gap-2"
                    >
                        <span className="material-symbols-outlined text-base">sensors</span>
                        <span>Start Instant Session</span>
                    </button>
                </div>
            </div>

            {/* Saved Presets Cards Grid (2 Presets + 1 Save Card = 3 Columns) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                {loading ? (
                    <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-center min-h-42.5 text-xs text-neutral-400">
                        Loading presets...
                    </div>
                ) : (
                    visiblePresets.map((preset) => (
                        <div
                            key={preset.id}
                            className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col justify-between space-y-4 hover:border-neutral-300 dark:hover:border-neutral-700 transition-all"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {preset.audience === "corporate" ? "Corporate" : "Preset"}
                  </span>
                                    <span className="text-[11px] font-bold text-neutral-400 font-mono">
                    {preset.duration_minutes}m Window
                  </span>
                                </div>

                                <h3 className="text-base font-bold text-neutral-900 dark:text-white leading-snug">
                                    {preset.label}
                                </h3>

                                <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-neutral-500 dark:text-neutral-400 pt-1 font-medium">
                                    {preset.gps_enabled ? (
                                        <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-blue-600">radar</span>
                                            {preset.allowed_radius_meters}m Radius
                    </span>
                                    ) : (
                                        <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">location_off</span>
                      GPS Off
                    </span>
                                    )}

                                    {preset.strict_device_id && (
                                        <span className="flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm text-emerald-600">security</span>
                      Anti-Proxy ON
                    </span>
                                    )}
                                </div>
                            </div>

                            <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                                <button
                                    type="button"
                                    onClick={() => handleDeletePreset(preset.id, preset.label)}
                                    className="text-xs font-semibold text-neutral-400 hover:text-red-500 transition-colors"
                                    title="Delete Preset"
                                >
                                    Delete
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleLaunchPreset(preset)} disabled={launchingPresetId === preset.id}
                                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 active:scale-95"
                                >
                                    <span className="material-symbols-outlined text-sm">play_arrow</span>
                                    <span>Launch</span>
                                </button>
                            </div>
                        </div>
                    ))
                )}

                {/* Active Save New Preset Card */}
                <button
                    type="button"
                    onClick={() => setIsModalOpen(true)}
                    className="p-5 rounded-2xl border-2 border-dashed border-neutral-300 dark:border-neutral-700 hover:border-blue-500 dark:hover:border-blue-400 bg-neutral-50/50 dark:bg-neutral-900/40 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group min-h-42.5"
                >
                    <div className="w-10 h-10 rounded-2xl bg-neutral-200/70 dark:bg-neutral-800 flex items-center justify-center text-neutral-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:scale-105 transition-all mb-2">
                        <span className="material-symbols-outlined text-xl">bookmark_add</span>
                    </div>
                    <h4 className="text-xs font-bold text-neutral-800 dark:text-neutral-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        Save New Preset
                    </h4>
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500 mt-0.5">
                        {hiddenCount > 0 && !showAllPresets
                            ? `+${hiddenCount} more saved preset${hiddenCount > 1 ? "s" : ""} hidden`
                            : "Lock classroom coordinates and geofence for 1-click starts"}
                    </p>
                </button>
            </div>
        </section>
    );
}
