import { LiveProSessionState } from "../types/pro";

const API_BASE_URL = import.meta.env.VITE_API_URL;

/**
 * Launches an authenticated Pro session (Instant or Preset-based).
 */
export async function fetchLiveProSessionApi(
    sessionId: string
): Promise<LiveProSessionState> {
    const response = await fetch(`${API_BASE_URL}/prosessions/${sessionId}/live`, {
        method: 'GET',
        credentials: 'include',
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to fetch live session state.');
    }
    return data;
}

export async function endProSessionEarlyApi(sessionId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/prosessions/${sessionId}/end`, {
        method: 'POST',
        credentials: 'include',
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Could not end session.');
    }
}
