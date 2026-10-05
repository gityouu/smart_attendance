import React, { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { getOrCreateHardwareUUID } from "../utils/device";
import { getBrowserCoordinates } from "../utils/geo";
import { submitCheckInApi } from "../api/checkInApi";
import { CheckInApiError, HardFailureType, SessionLifecycle } from "../types/attendance";
import { formatCheckInErrorMessage } from "../context/checkInErrorContext";
import { AudienceType } from "../types/audience";

export function useCheckIn() {
    const [searchParams] = useSearchParams();
    const { sessionId } = useParams<{ sessionId: string }>();

    const [loading, setLoading] = useState(false);
    const [isVerified, setIsVerified] = useState(false);
    const [lifecycle, setLifecycle] = useState<SessionLifecycle>('loading');
    const [studentId, setStudentId] = useState('');
    const [fullName, setFullName] = useState('');

    // Hard terminal failure state (switches view to FailureOverlay)
    const [hardFailure, setHardFailure] = useState<HardFailureType | null>(null);

    const token =
        searchParams.get('tc') ||
        searchParams.get('ts') ||
        searchParams.get('t') ||
        ''
    ;

    const isCorporate = searchParams.has('tc');
    const audience: AudienceType = isCorporate ? 'corporate' : 'school';

    const handleCheckIn = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (lifecycle !== 'active') {
            toast.error('Session Closed', {
                description: 'This attendance session is no longer accepting submissions.',
            });
            return;
        }

        if (!sessionId || !token) {
            toast.error('Scan Required', {
                description: 'Please scan the active dynamic QR code on the screen.',
            });
            return;
        }

        if (audience === 'school' && !studentId.trim()) {
            toast.info('Required Field', { description: 'Please enter your Student ID.' });
            return;
        }

        if (audience === 'corporate' && !fullName.trim()) {
            toast.info('Required Field', { description: 'Please enter your Full Name.' });
            return;
        }

        setLoading(true);

        try {
            const hardwareUuid = getOrCreateHardwareUUID();
            let lat: number | undefined;
            let long: number | undefined;

            try {
                const coords = await getBrowserCoordinates();
                lat = coords.lat;
                long = coords.long;
            } catch {
                // Background geo check
            }

            // Student identifier:
            // School: uses studentId
            // Corporate: uses badge ID if typed, otherwise falls back to full name
            const identifier = audience === 'school'
                ? studentId.trim()
                : (studentId.trim() || fullName.trim())
            ;

            const name = audience === 'corporate'
                ? fullName.trim()
                : studentId.trim()
            ;

            await submitCheckInApi({
                session_id: sessionId,
                student_identifier: identifier,
                student_name: name,
                hardware_uuid: hardwareUuid,
                token: token.trim(),
                lat,
                long,
            });

            setIsVerified(true);
        } catch (err: unknown) {
            const apiError = err as CheckInApiError;
            const incident = apiError.incident_type;

            // 1. HARD BLOCKS -> Mount persistent FailureOverlay
            if (incident === 'device_collision' || incident === 'proxy_detected') {
                setHardFailure('device_collision');
                return;
            }
            if (incident === 'capacity_exceeded') {
                setHardFailure('capacity_exceeded');
                return;
            }
            if (incident === 'already_checked_in') {
                setHardFailure('already_checked_in');
                return;
            }

            // 2. SOFT / RETRIABLE ERRORS -> Toast feedback (stays on form)
            toast.error('Verification Incomplete', {
                description: formatCheckInErrorMessage(err),
            });
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        setLoading,
        isVerified,
        setIsVerified,
        lifecycle,
        setLifecycle,
        isCorporate,
        audience,
        studentId,
        setStudentId,
        fullName,
        setFullName,
        hardFailure,
        setHardFailure,
        sessionId,
        handleCheckIn
    };
}
