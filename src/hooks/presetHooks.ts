import React, { useState } from 'react';
import { toast } from 'sonner';
import { getBrowserCoordinates } from '../utils/geo';
import { CreatePresetPayload, SavePresetModalProps, SessionPreset } from '../types/dashboard';
import { createHostPresetApi, deleteHostPresetApi, fetchHostPresetsApi } from "../api/presetApi";
import { createSessionApi } from "../api/sessionApi";
import { useNavigate } from "react-router-dom";

export function useSavePresetForm({ onSave, onClose }: Omit<SavePresetModalProps, 'isOpen'>) {
    const [label, setLabel] = useState('');
    const [audience, setAudience] = useState<'school' | 'corporate'>('school');
    const [durationMinutes, setDurationMinutes] = useState(15);
    const [gpsEnabled, setGpsEnabled] = useState(true);
    const [radiusMeters, setRadiusMeters] = useState(30);
    const [strictDeviceId, setStrictDeviceId] = useState(true);
    const [coords, setCoords] = useState<{ lat: number; long: number } | null>(null);
    const [locating, setLocating] = useState(false);
    const [saving, setSaving] = useState(false);

    const handleCaptureLocation = async () => {
        setLocating(true);
        try {
            const position = await getBrowserCoordinates();
            setCoords({
                lat: Number(position.lat.toFixed(6)),
                long: Number(position.long.toFixed(6)),
            });
            toast.success('Classroom Coordinates Locked', {
                description: 'GPS location captured successfully.',
            });
        } catch (err: any) {
            toast.error('Location Error', {
                description: err.message || 'Could not acquire GPS coordinates.',
            });
        } finally {
            setLocating(false);
        }
    };

    const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!label.trim()) {
            toast.error('Missing Label', { description: 'Enter a name for this preset.' });
            return;
        }

        if (gpsEnabled && !coords) {
            toast.error('Coordinates Required', {
                description: 'Lock your classroom GPS coordinates or disable GPS verification.',
            });
            return;
        }

        setSaving(true);
        try {
            await onSave({
                label: label.trim(),
                audience,
                duration_minutes: durationMinutes,
                gps_enabled: gpsEnabled,
                center_lat: gpsEnabled && coords ? coords.lat : null,
                center_long: gpsEnabled && coords ? coords.long : null,
                allowed_radius_meters: radiusMeters,
                strict_device_id: strictDeviceId,
            });

            setLabel('');
            setCoords(null);
            onClose();
        } finally {
            setSaving(false);
        }
    };

    return {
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
    };
}

export function usePresetInfo() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [presets, setPresets] = useState<SessionPreset[]>([]);
    const [launchingPresetId, setLaunchingPresetId] = useState<string | null>(null);

    const loadPresets = async () => {
        try {
            const data = await fetchHostPresetsApi();
            setPresets(data);
        } catch (err: any) {
            toast.error("Could not load presets", {
                description: err.message,
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSavePreset = async (payload: CreatePresetPayload) => {
        try {
            const created = await createHostPresetApi(payload);
            setPresets((prev) => [created, ...prev]);
            toast.success("Preset Saved", {
                description: `"${created.label}" is ready for 1-click launch.`,
            });
        } catch (err: any) {
            toast.error("Save Failed", { description: err.message });
            throw err;
        }
    };

    const handleDeletePreset = async (id: string, label: string) => {
        try {
            await deleteHostPresetApi(id);
            setPresets((prev) => prev.filter((item) => item.id !== id));
            toast.success("Preset Removed", { description: `"${label}" was deleted.` });
        } catch (err: any) {
            toast.error("Delete Failed", { description: err.message });
        }
    };

    const handleLaunchPreset = async (preset: SessionPreset) => {
        setLaunchingPresetId(preset.id);
        try {
            const session = await createSessionApi({
                name: preset.label,
                tier: 'pro',
                audience: preset.audience,
                duration_minutes: preset.duration_minutes,
                gps_enabled: preset.gps_enabled,
                center_lat: preset.center_lat,
                center_long: preset.center_long,
                allowed_radius_meters: preset.allowed_radius_meters,
                strict_device_id: preset.strict_device_id,
            });

            toast.success("Preset Launched!", {
                description: `${preset.label} is live.`,
            });

            navigate(
                `/live-session/${session.session_id}?audience=${preset.audience}`,
                { state: { initialToken: session.initial_token } }
            );
        } catch (err: any) {
            toast.error("Launch Failed", {
                description: err.message || "Could not launch preset session.",
            });
        } finally {
            setLaunchingPresetId(null);
        }
    };

    return {
        loading,
        setLoading,
        presets,
        setPresets,
        launchingPresetId,
        setLaunchingPresetId,
        loadPresets,
        handleSavePreset,
        handleDeletePreset,
        handleLaunchPreset
    };
}
