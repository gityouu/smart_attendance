import { AudienceType } from "./audience";

//Core Tier Definition
export type OrganizationTier = 'free' | 'pro' | 'enterprise';

export type SessionLifecycle = 'loading' | 'active' | 'expired' | 'completed' | 'not_found';

export type HardFailureType = 'device_collision' | 'capacity_exceeded' | 'already_checked_in';

//Incident & Fraud Error Types
export type FraudIncidentType =
    | 'device_collision'
    | 'out_of_bounds'
    | 'token_expired'
    | 'rate_limited'
    | 'invalid_identity';

//Payload sent when creating a new session
export interface CreateSessionPayload {
    name: string;
    ad_hoc_email?: string;
    duration_minutes?: number;
    tier?: OrganizationTier;
    audience?: AudienceType;
    host_hardware_uuid?: string;
    gps_enabled?: boolean;
    center_lat?: number | null;
    center_long?: number | null;
    allowed_radius_meters?: number;
    strict_device_id?: boolean;
    course_id?: string;
}

//Response returned after session creation
export interface CreateSessionResponse {
    session_id: string;
    name: string;
    tier: OrganizationTier;
    status: 'active' | 'completed' | 'expired';
    initial_token: string;
    rotation_interval_seconds: number;
    duration_minutes: number;
    starts_at: string;
    ends_at: string;
    gps_enabled: boolean;
    strict_device_id: boolean;
}

export interface ExtendedFormProps {
    onSessionCreated: (session: CreateSessionResponse) => void;
    onSessionReset?: () => void;
    isSessionActive?: boolean;
    triggerCooldownSeconds?: number;
    audience?: AudienceType;
}

export interface ExtendedQRCodeProps {
    sessionId?: string;
    initialToken?: string;
    rotationIntervalSeconds?: number;
    durationMinutes?: number;
    tier?: OrganizationTier;
    audience?: AudienceType;
    hideActions?: boolean;
    onSessionExpired?: () => void;
    onOpenDashboard?: () => void;
}

//Payload sent by a student scanning the QR
export interface CheckInPayload {
    session_id: string;
    student_identifier: string;
    student_name: string;
    hardware_uuid: string;
    token: string;
    lat?: number;
    long?: number;
}

//Response returned from check-in
export interface CheckInResponse {
    success: boolean;
    message: string;
    incident_type?: FraudIncidentType;
    record?: {
        id: string;
        student_name: string;
        verified_at: string;
        distance_meters: number | null;
    };
}

export interface CheckInFormProps {
    audience?: AudienceType;
    studentId: string;
    fullName: string;
    onStudentIdChange: (val: string) => void;
    onFullNameChange: (val: string) => void;
}

export interface CheckInLabelProps {
    sessionName?: string;
}

export interface SuccessOverlayProps {
    course?: string | undefined;
}

export interface ExpiredOverlayProps {
    sessionName?: string;
    lifecycleState?: 'expired' | 'completed' | string;
}

export interface CheckInApiError extends Error {
    incident_type?: string;
    code?: string;
    status?: number;
}

export interface FailureOverlayProps {
    type: HardFailureType;
    course?: string;
    onReset?: () => void;
}
