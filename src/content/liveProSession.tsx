import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import QRCode from '../components/session/qrcode';
import { formatProTimeRemainClock } from "../utils/timerFormats";
import { useLiveStates } from "../hooks/dashboardHooks";
import { formatIncidentLabel } from "../context/checkInErrorContext";

export default function LiveProSession() {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const location = useLocation();

    const audience = searchParams.get('audience') === 'corporate' ? 'corporate' : 'school';
    const routedInitialToken = (location.state as { initialToken?: string } | null)?.initialToken;

    const [secondsLeft, setSecondsLeft] = useState<number>(0);
    const [seedToken, setSeedToken] = useState<string | undefined>(routedInitialToken);

    const {
        state,
        loading,
        ending,
        syncLiveState,
        handleEndSession
    } = useLiveStates();


    // Capture initialToken once so 4s roll-call polls never reset QRCode's 30s rotation timer
    useEffect(() => {
        if (state?.qrToken && !seedToken) {
            setSeedToken(state.qrToken);
        }
    }, [state?.qrToken, seedToken]);

    // Poll live roll call & fraud incidents every 4 seconds (read-only)
    useEffect(() => {
        syncLiveState();
        const pollInterval = setInterval(syncLiveState, 4000);
        return () => clearInterval(pollInterval);
    }, [syncLiveState]);

    // Countdown clock
    useEffect(() => {
        if (!state?.session?.ends_at || state.session.status !== 'active') {
            setSecondsLeft(0);
            return;
        }

        const updateClock = () => {
            const diff = Math.max(
                0,
                Math.floor((new Date(state.session.ends_at).getTime() - Date.now()) / 1000)
            );
            setSecondsLeft(diff);
        };

        updateClock();
        const timer = setInterval(updateClock, 1000);
        return () => clearInterval(timer);
    }, [state?.session?.ends_at, state?.session?.status]);

    if (loading) {
        return (
            <div className="h-screen w-screen flex items-center justify-center bg-surface dark:bg-neutral-950">
                <div className="flex flex-col items-center gap-3">
                    <div className="w-8 h-8 border-3 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Initializing Live Pro Stage...
          </span>
                </div>
            </div>
        );
    }

    if (!state) {
        return (
            <div className="h-screen w-screen flex flex-col items-center justify-center bg-surface dark:bg-neutral-950 gap-4">
                <p className="text-sm font-bold text-neutral-500">Session could not be loaded.</p>
                <button
                    type="button"
                    onClick={() => navigate('/dashboard')}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
                >
                    Back to Dashboard
                </button>
            </div>
        );
    }

    const { session, attendees, incidents } = state;
    const isActive = session.status === 'active';

    return (
        <div className="min-h-screen bg-surface dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
            {/* Top Stage Header */}
            <header className="sticky top-0 z-30 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800 px-6 py-3.5">
                <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate('/dashboard')}
                            className="p-2 rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-500 transition-colors"
                            title="Back to Dashboard"
                        >
                            <span className="material-symbols-outlined text-lg">arrow_back</span>
                        </button>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-lg font-headline font-extrabold tracking-tight">
                                    {session.name}
                                </h1>
                                <span
                                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                        isActive
                                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                            : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-500'
                                    }`}
                                >
                  {isActive ? 'Broadcasting Live' : 'Completed'}
                </span>
                            </div>
                            <p className="text-[11px] text-neutral-400">
                                {session.gps_enabled
                                    ? `Geofence: ${session.allowed_radius_meters}m`
                                    : 'GPS Off'}{' '}
                                • {session.strict_device_id ? 'Hardware Anti-Proxy Active' : 'Standard Lock'}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        {isActive && (
                            <>
                                <div className="px-3.5 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 font-mono text-sm font-bold text-blue-600 dark:text-blue-400">
                                    {formatProTimeRemainClock(secondsLeft)}
                                </div>
                                <button
                                    type="button"
                                    onClick={handleEndSession}
                                    disabled={ending}
                                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition-all shadow-xs disabled:opacity-50"
                                >
                                    {ending ? 'Ending...' : 'End Session'}
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </header>

            {/* Main 3-Column Pro Workspace */}
            <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Live Rotating QR Code Card (4 cols) */}
                <div className="lg:col-span-4 space-y-4">
                    <div className="rounded-2xl overflow-hidden border border-neutral-200/80 dark:border-neutral-800 shadow-xs">
                        <QRCode
                            sessionId={isActive ? session.id : undefined}
                            initialToken={seedToken}
                            rotationIntervalSeconds={session.token_rotation_interval || 30}
                            durationMinutes={session.duration_minutes}
                            tier="pro"
                            audience={audience}
                            hideActions={true}
                            onSessionExpired={() => syncLiveState()}
                        />
                    </div>

                    {/* Quick Stats */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800">
                            <p className="text-[11px] font-bold uppercase text-neutral-400">Verified</p>
                            <p className="text-2xl font-headline font-extrabold text-emerald-600 mt-1">
                                {attendees.length}
                            </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800">
                            <p className="text-[11px] font-bold uppercase text-neutral-400">Blocked Proxies</p>
                            <p className="text-2xl font-headline font-extrabold text-amber-600 mt-1">
                                {incidents.length}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Center: Live Verified Roll Call Feed (5 cols) */}
                <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                        <h2 className="text-sm font-headline font-extrabold">
                            Live Roll Call ({attendees.length})
                        </h2>
                        {isActive && (
                            <span className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                Live Feed
              </span>
                        )}
                    </div>

                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-130 overflow-y-auto">
                        {attendees.length === 0 ? (
                            <div className="p-10 text-center text-xs text-neutral-400">
                                Waiting for attendees to scan...
                            </div>
                        ) : (
                            attendees.map((att) => (
                                <div key={att.id} className="px-5 py-3.5 flex items-center justify-between">
                                    <div>
                                        <p className="text-xs font-bold text-neutral-900 dark:text-white">
                                            {att.student_name || att.student_identifier}
                                        </p>
                                        {att.student_name && (
                                            <p className="text-[11px] font-mono text-neutral-400">
                                                {att.student_identifier}
                                            </p>
                                        )}
                                    </div>
                                    <div className="text-right">
                    <span className="text-[11px] font-mono text-neutral-400 block">
                      {new Date(att.verified_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit',
                      })}
                    </span>
                                        {att.distance_meters !== null && (
                                            <span className="text-[10px] text-emerald-600 font-semibold">
                        {Math.round(Number(att.distance_meters))}m away
                      </span>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right: Live Anti-Proxy / Quarantine Drawer (3 cols) */}
                <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs flex flex-col overflow-hidden">
                    <div className="px-5 py-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center gap-2">
                        <span className="material-symbols-outlined text-amber-500 text-lg">gpp_maybe</span>
                        <h2 className="text-sm font-headline font-extrabold">
                            Fraud Drawer ({incidents.length})
                        </h2>
                    </div>

                    <div className="divide-y divide-neutral-100 dark:divide-neutral-800 max-h-130 overflow-y-auto">
                        {incidents.map((inc) => {
                            const badge = formatIncidentLabel(inc.incident_type);
                            return (
                                <div key={inc.id} className="p-4 space-y-1 bg-amber-50/40 dark:bg-amber-950/10">
      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-500/15 text-amber-700 dark:text-amber-400">
        {badge.title}
      </span>
                                    <p className="text-xs font-bold pt-1 text-neutral-900 dark:text-white">
                                        {inc.student_identifier || 'Unknown ID'}
                                    </p>
                                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                                        {badge.subtitle}
                                    </p>
                                    {inc.calculated_distance_meters !== null && (
                                        <p className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">
                                            Distance: {Math.round(Number(inc.calculated_distance_meters))}m
                                        </p>
                                    )}
                                    <p className="text-[10px] font-mono text-neutral-400">
                                        {new Date(inc.occurred_at).toLocaleTimeString()}
                                    </p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </main>
        </div>
    );
}
