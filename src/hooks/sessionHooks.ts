import React, { useState } from "react";
import { CreateSessionResponse, ExtendedFormProps, ExtendedQRCodeProps } from "../types/attendance";
import { getBrowserCoordinates } from "../utils/geo";
import { getOrCreateHardwareUUID } from "../utils/device";
import {createSessionApi, endSessionApi} from "../api/sessionApi";
import { toast } from "sonner";
import { formatUserErrorMessage } from "../context/createSessionErrorContext";

const COOLDOWN_KEY = 'formally_host_cooldown_until';

export function useSessionCreation({ onSessionCreated, onSessionReset }: ExtendedFormProps) {
    const [courseName, setCourseName] = useState('');
    const [email, setEmail] = useState('');
    const [durationMinutes, setDurationMinutes] = useState<number>(5);
    const [strictDeviceId, setStrictDeviceId] = useState(true);
    const [gpsEnabled, setGpsEnabled] = useState(false);
    const [loading, setLoading] = useState(false);
    const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);

    const applyCooldown = (seconds: number) => {
        setCooldownSeconds(seconds);
        localStorage.setItem(COOLDOWN_KEY, String(Date.now() + seconds * 1000));
    };

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (cooldownSeconds > 0) return;

        setLoading(true);

        try {
            let centerLat: number | null = null;
            let centerLong: number | null = null;

            if (gpsEnabled) {
                const coords = await getBrowserCoordinates();
                centerLat = coords.lat;
                centerLong = coords.long;
            }

            const hostUuid = getOrCreateHardwareUUID();

            const session = await createSessionApi({
                name: courseName,
                ad_hoc_email: email,
                duration_minutes: durationMinutes,
                tier: 'free',
                host_hardware_uuid: hostUuid,
                gps_enabled: gpsEnabled,
                center_lat: centerLat,
                center_long: centerLong,
                allowed_radius_meters: 50,
                strict_device_id: strictDeviceId,
            });

            toast.success('Session created successfully!', {
                description: 'Your rotating dynamic QR code is now live.',
            });

            setCourseName('');
            setEmail('');

            if (onSessionCreated) {
                onSessionCreated(session);
            }
        } catch (err: unknown) {
            const apiError = err as Error & { remaining_seconds?: number; code?: string; status?: number };

            if (onSessionReset) {
                onSessionReset();
            }

            const errorMsg = apiError.message?.toLowerCase() || '';
            const isCooldownError =
                apiError.status === 429 ||
                apiError.code === 'HOST_COOLDOWN_ACTIVE' ||
                errorMsg.includes('cooldown') ||
                errorMsg.includes('free tier limit');

            if (apiError.remaining_seconds && apiError.remaining_seconds > 0) {
                applyCooldown(apiError.remaining_seconds);
            } else if (isCooldownError) {
                const match = errorMsg.match(/(\d+)\s*minute/);
                const fallbackSecs = match ? Number(match[1]) * 60 : 120;
                applyCooldown(fallbackSecs);
            }

            toast.error('Could not start session', {
                description: formatUserErrorMessage(err),
            });
        } finally {
            setLoading(false);
        }
    };

    return {
        courseName,
        setCourseName,
        email,
        setEmail,
        durationMinutes,
        setDurationMinutes,
        strictDeviceId,
        setStrictDeviceId,
        gpsEnabled,
        setGpsEnabled,
        loading,
        setLoading,
        cooldownSeconds,
        setCooldownSeconds,
        handleSubmit,
        COOLDOWN_KEY
    };
}

export function useSessionCreated(){
    const [createdSession, setCreatedSession] = useState<CreateSessionResponse | null>(null);
    const [cooldownTrigger, setCooldownTrigger] = useState<number>(0);

    const handleSessionCreated = (session: CreateSessionResponse) => {
        setCreatedSession(session);
    };

    const handleSessionReset = () => {
        setCreatedSession(null);
    };

    // When the session expires: clear the QR back to default immediately and trigger host cooldown
    const handleSessionExpired = () => {
        setCreatedSession(null);
        setCooldownTrigger(120);
    };

    return {
        createdSession,
        setCreatedSession,
        cooldownTrigger,
        setCooldownTrigger,
        handleSessionCreated,
        handleSessionReset,
        handleSessionExpired
    };
}

export function useQR({ onOpenDashboard, onSessionExpired, sessionId, tier = 'free' }: ExtendedQRCodeProps) {
    const [isEnding, setIsEnding] = useState<boolean>(false);

    const handleDashboardClick = () => {
        if (tier === 'free') {
            toast.info('Pro Feature', {
                description: 'Live check-in dashboards are available on the Pro tier. Your full attendance CSV report ' +
                    'will be emailed once this session concludes.',
                action: {
                    label: 'View Plans',
                    onClick: () => (window.location.href = '/pricing'),
                },
                duration: 8000,
            });
            return;
        }

        if (onOpenDashboard) {
            onOpenDashboard();
        }
    };

    const handleEndSession = async () => {
        if (!sessionId || isEnding) return;

        setIsEnding(true);
        try {
            await endSessionApi(sessionId);
            toast.success('Session Ended', {
                description: 'Attendance report has been emailed to the host.',
            });

            // Notify parent to reset QR and trigger host cooldown
            if (onSessionExpired) {
                onSessionExpired();
            }
        } catch (err: unknown) {
            const apiError = err as Error;
            toast.error('Error ending session', {
                description: apiError.message || 'Could not end session.',
            });
        } finally {
            setIsEnding(false);
        }
    };

    return {
        isEnding,
        setIsEnding,
        handleDashboardClick,
        handleEndSession
    };
}