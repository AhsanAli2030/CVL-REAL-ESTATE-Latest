const CONFIGURED_API = process.env.NEXT_PUBLIC_API_URL;
const API_BASE = CONFIGURED_API || 'http://localhost:3000';

/**
 * The backend is reachable only where an address for it is known: the one set in the environment,
 * or localhost when this site itself runs on localhost. Without this check the public site would
 * ask every visitor's browser to look for a backend on the visitor's own computer.
 */
function backendKnown(): boolean {
    if (CONFIGURED_API) return true;
    return typeof window !== 'undefined' && ['localhost', '127.0.0.1'].includes(window.location.hostname);
}

export interface AuthUser {
    id: string;
    email: string;
    name: string | null;
    avatarUrl: string | null;
}

/**
 * Get current authenticated user.
 */
export async function getCurrentUser(): Promise<AuthUser | null> {
    if (!backendKnown()) return null;
    try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
            credentials: 'include',
        });
        if (!res.ok) return null;
        const data = await res.json();
        return data.user;
    } catch {
        return null;
    }
}

/**
 * Redirect to Google OAuth login.
 */
export function redirectToGoogleLogin(): void {
    window.location.href = `${API_BASE}/api/auth/google`;
}

/**
 * Logout and redirect to login page.
 */
export function logout(): void {
    window.location.href = `${API_BASE}/api/auth/logout`;
}

/**
 * Check if user is authenticated.
 */
export async function isAuthenticated(): Promise<boolean> {
    const user = await getCurrentUser();
    return user !== null;
}
