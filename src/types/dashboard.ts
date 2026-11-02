import { LaunchProSessionPayload } from "./pro";

export interface SessionPreset {
    id: string;
    label: string;
    audience: 'school' | 'corporate';
    duration_minutes: number;
    gps_enabled: boolean;
    center_lat: number | null;
    center_long: number | null;
    allowed_radius_meters: number;
    strict_device_id: boolean;
    created_at: string;
}

export interface CreatePresetPayload {
    label: string;
    audience: 'school' | 'corporate';
    duration_minutes: number;
    gps_enabled: boolean;
    center_lat: number | null;
    center_long: number | null;
    allowed_radius_meters: number;
    strict_device_id: boolean;
}

export interface InstantSessionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onLaunch: (payload: LaunchProSessionPayload) => Promise<void>;
}

export interface SavePresetModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (payload: CreatePresetPayload) => Promise<void>;
}

export interface DashboardKPIStats {
    verifiedAttendees: number;
    completedSessions: number;
    flaggedAttempts: number;
}
