import React, { useCallback, useEffect, useState } from "react";
import { completeFirstPasswordChangeApi } from "../api/authApi";
import { toast } from "sonner";
import { DashboardKPIStats, InstantSessionModalProps } from "../types/dashboard";
import { getBrowserCoordinates } from "../utils/geo";
import { LaunchProSessionPayload, LiveProSessionState } from "../types/pro";
import { createSessionApi } from "../api/sessionApi";
import { useNavigate, useParams } from "react-router-dom";
import { endProSessionEarlyApi, fetchLiveProSessionApi } from "../api/proSessionApi";
import { fetchDashboardKPIsApi } from "../api/dashboardApi";

export interface Props {
    isOpen: boolean;
    onSuccess: () => void;
}

export function useFirstTimeLoginHook({ onSuccess }: Props) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (newPassword.length < 8) {
            toast.error('Password too short', {
                description: 'Permanent password must be at least 8 characters.',
            });
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Mismatch', { description: 'Passwords do not match.' });
            return;
        }

        setLoading(true);
        try {
            await completeFirstPasswordChangeApi(newPassword);

            toast.success('Security Configured', {
                description: 'Your permanent password has been saved.',
            });

            onSuccess();
        } catch (err: any) {
            toast.error('Update Failed', {
                description: err.message || 'Could not update password.',
            });
        } finally {
            setLoading(false);
        }
    };

    return {
        newPassword,
        setNewPassword,
        loading,
        confirmPassword,
        setConfirmPassword,
        handleSubmit,
    };
}

export function useHandleSubmit({ onLaunch, onClose }: Omit<InstantSessionModalProps, 'isOpen'>) {
    const [name, setName] = useState('');
    const [audience, setAudience] = useState<'school' | 'corporate'>('school');
    const [durationMinutes, setDurationMinutes] = useState<number>(15);
    const [gpsEnabled, setGpsEnabled] = useState<boolean>(false);
    const [radiusMeters, setRadiusMeters] = useState<number>(30);
    const [strictDeviceId, setStrictDeviceId] = useState<boolean>(true);
    const [launching, setLaunching] = useState<boolean>(false);

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLaunching(true);

        try {
            let centerLat: number | null = null;
            let centerLong: number | null = null;

            if (gpsEnabled) {
                const coords = await getBrowserCoordinates();
                centerLat = coords.lat;
                centerLong = coords.long;
            }

            await onLaunch({
                name: name.trim() || undefined,
                audience,
                duration_minutes: durationMinutes,
                gps_enabled: gpsEnabled,
                center_lat: centerLat,
                center_long: centerLong,
                allowed_radius_meters: radiusMeters,
                strict_device_id: strictDeviceId,
            });

            setName('');
            onClose();
        } catch (err: any) {
            toast.error('Session Launch Failed', {
                description: err.message || 'Could not start instant session.',
            });
        } finally {
            setLaunching(false);
        }
    };

    return {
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
    };
}

export function useInstantLaunch(){
    const navigate = useNavigate();

    const handleLaunchInstant = async (payload: LaunchProSessionPayload) => {
        const session = await createSessionApi({
            name: payload.name || '',
            tier: 'pro',
            audience: payload.audience || 'school',
            duration_minutes: payload.duration_minutes || 15,
            gps_enabled: payload.gps_enabled,
            center_lat: payload.center_lat,
            center_long: payload.center_long,
            allowed_radius_meters: payload.allowed_radius_meters || 30,
            strict_device_id: payload.strict_device_id ?? true,
        });

        toast.success("Session Broadcast Live!", {
            description: `${session.name} is now accepting check-ins.`,
        });

        navigate(
            `/live-session/${session.session_id}?audience=${payload.audience || 'school'}`,
            { state: { initialToken: session.initial_token } }
        );
    };

    return {
        handleLaunchInstant
    };
}

export function useLiveStates() {
    const { sessionId } = useParams<{ sessionId: string }>();

    const [state, setState] = useState<LiveProSessionState | null>(null);
    const [loading, setLoading] = useState(true);
    const [ending, setEnding] = useState(false);

    const syncLiveState = useCallback(async () => {
        if (!sessionId) return;
        try {
            const data = await fetchLiveProSessionApi(sessionId);
            setState(data);
        } catch (err: any) {
            toast.error('Session Sync Error', { description: err.message });
        } finally {
            setLoading(false);
        }
    }, [sessionId]);

    const handleEndSession = async () => {
        if (!sessionId) return;
        setEnding(true);
        try {
            await endProSessionEarlyApi(sessionId);
            toast.success('Session Completed', {
                description: 'Attendance has been archived to your dashboard.',
            });
            await syncLiveState();
        } catch (err: any) {
            toast.error('Error Ending Session', { description: err.message });
        } finally {
            setEnding(false);
        }
    };


    return{
        state,
        setState,
        loading,
        setLoading,
        ending,
        setEnding,
        syncLiveState,
        handleEndSession
    };
}

export function useDashboardKPIs() {
    const [stats, setStats] = useState<DashboardKPIStats>({
        verifiedAttendees: 0,
        completedSessions: 0,
        flaggedAttempts: 0,
    });

    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let isMounted = true;

        const loadKPIs = async () => {
            try {
                const data = await fetchDashboardKPIsApi();
                if (isMounted) setStats(data);
            } catch (err: any) {
                if (isMounted) {
                    toast.error('Metrics Unavailable', {
                        description: err.message || 'Could not load dashboard KPIs.',
                    });
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        loadKPIs();
        return () => {
            isMounted = false;
        };
    }, []);

    return { stats, loading };
}
