import { CreatePresetPayload, SessionPreset } from "../types/dashboard";

const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function fetchHostPresetsApi(): Promise<SessionPreset[]> {
    const response = await fetch(`${API_BASE_URL}/presets`, {
        method: 'GET',
        credentials: 'include',
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to load presets.');
    }
    return data.presets;
}

export async function createHostPresetApi(
    payload: CreatePresetPayload
): Promise<SessionPreset> {
    const response = await fetch(`${API_BASE_URL}/presets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to save preset.');
    }
    return data.preset;
}

export async function deleteHostPresetApi(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/presets/${id}`, {
        method: 'DELETE',
        credentials: 'include',
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete preset.');
    }
}
