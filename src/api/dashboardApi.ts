import { DashboardKPIStats } from '../types/dashboard';

const API_BASE_URL = import.meta.env.VITE_API_URL;

export async function fetchDashboardKPIsApi(): Promise<DashboardKPIStats> {
    const response = await fetch(`${API_BASE_URL}/kpis`, {
        method: 'GET',
        credentials: 'include',
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to load dashboard metrics.');
    }

    return data.data;
}
