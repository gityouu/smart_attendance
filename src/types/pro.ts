export interface LaunchProSessionPayload {
    name?: string;
    audience?: 'school' | 'corporate';
    duration_minutes?: number;
    gps_enabled: boolean;
    center_lat?: number | null;
    center_long?: number | null;
    allowed_radius_meters?: number;
    strict_device_id?: boolean;
}

export interface ProSessionRecord {
    id: string;
    user_id: string;
    name: string;
    tier: string;
    status: string;
    duration_minutes: number;
    token_rotation_interval?: number;
    gps_enabled: boolean;
    center_lat: number | null;
    center_long: number | null;
    allowed_radius_meters: number;
    strict_device_id: boolean;
    starts_at: string;
    ends_at: string;
}

export interface LiveAttendeeRecord {
    id: string;
    student_identifier: string;
    student_name: string | null;
    hardware_uuid: string;
    distance_meters: number | null;
    status: string;
    verified_at: string;
}

export interface FraudIncidentRecord {
    id: string;
    student_identifier: string | null;
    hardware_uuid: string | null;
    incident_type: string;
    calculated_distance_meters: number | null;
    occurred_at: string;
}

export interface LiveProSessionState {
    success: boolean;
    session: ProSessionRecord;
    qrToken: string | null;
    attendees: LiveAttendeeRecord[];
    incidents: FraudIncidentRecord[];
}
